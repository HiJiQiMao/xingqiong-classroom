// Capture the actual WebGL scenes, without any of the surrounding UI.
// Run after standalone, then rebuild once to embed these small previews.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const file=path.resolve(process.env.ORBIT_INTEGRATED_FILE||'dist/星穹课堂 3.0.html')
const output='test-results/fieldwork/bay-previews'
const shots=[
 null,['physics-31',0,18],['physics-27',0,61],['bio-0',1,76],['chem-31',1,87],
 ['math-7',0,0],['math-6',0,254],['geo-26',0,37],['physics-11',2,39],['geoPlus-6',0,52],
 ['geo-22',0,2340],['chem-8',0,69],['physics-42',0,420],['geo-25',0,49],['chem-4',0,3.6]
]
;(async()=>{
 fs.mkdirSync(output,{recursive:true})
 const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1056,height:692},offline:true,reducedMotion:'reduce',locale:'zh-CN'})
 p.setDefaultTimeout(23000)
 p.on('pageerror',e=>console.error(e.message.slice(0,140)))
 await p.addInitScript(()=>location.protocol==='file:'&&localStorage.setItem('xq-bay-render-classroom-v1',JSON.stringify({mode:'ultra'})))
 const selected=process.argv.slice(2).map(Number)
 for(let i=1;i<shots.length;i++){
  if(selected.length&&!selected.includes(i))continue
  const [id,mode,value]=shots[i]
  await p.goto('about:blank')
  await p.goto(pathToFileURL(file).href+'#bay/'+id)
  await p.waitForSelector('#xq-bay[data-status=ready][data-site="'+i+'"]')
  await p.click('[data-bay-mode="'+mode+'"]')
  await p.locator('#bay-value').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},value)
  await p.click('[data-bay-act=clean]')
  await p.addStyleTag({content:'#xq-bay [data-bay-act=restore]{visibility:hidden!important}'})
  await p.waitForTimeout(480)
  const base=output+'/'+id
  await p.screenshot({path:base+'.png'})
  execFileSync('ffmpeg',['-loglevel','error','-y','-i',base+'.png','-vf','scale='+(i>=12?960:640)+':-2','-c:v','libwebp','-quality','91','public/covers/bay-scene-'+id+'.webp'])
  console.log('captured',id)
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,450));process.exitCode=1})
