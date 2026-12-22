// Mouse/touch tests use rendered picking and real input, including the 3D model in the lobby.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const site=path.resolve(process.env.SITE_TEST||'dist'),folder=path.resolve(process.env.CHECKS||'test-results/hands-on')
const W=+(process.env.WIDTH||1440),H=+(process.env.HEIGHT||900),small=W<700
const cases=[
 ['geoPlus-13',.39,.57,.114,0],['geo-10',.39,.57,.114,0],
 ['geoPlus-0',.24,.26,0,-.099],
 ['geo-8',.48,.56,0,.094],
 ['geo-22',.36,.47,.089,-.091],
 ['geo-25',.5,.215,.138,0],
 ['physics-79',.29,.423,.119,0],
 ['physics-97',.248,.539,.087,0],
 ['physics-62',.233,.618,0,.115],
 ['physics-43',.5,.146,-.085,0],
 ['physics-80',.57,.47,.081,0],['physics-81',.79,.33,0,-.086],['physics-84',.5,.37,.12,0],
 ['physics-44',.677,.679,0,-.17],['physics-46',.499,.469,0,.128],['physics-47',.697,.632,0,-.134],
 ...[48,55,57].map(n=>['physics-'+n,.448,.37,0,.128]),...[49,51,52,56,108].map(n=>['physics-'+n,.625,.62,.139,0]),...[54,98].map(n=>['physics-'+n,.63,.594,0,-.149]),
 ['physics-42',.5,.43,0,.11],['physics-41',.352,.36,0,.14],['physics-99',.355,.47,0,.155],['physics-35',.608,.54,.12,0],['physics-20',.393,.66,0,.14],['physics-34',.27,.72,.13,0],['physics-88',.54,.62,0,.14],['physics-12',.76,.53,.14,0],['physics-14',.241,.49,-.07,0],['physics-8',.662,.5,.13,0],['physics-27',.41,.57,0,.14],['physics-29',.49,.45,0,.11],['physics-69',.36,.4,0,.11],['math-1',.648,.31,0,.13],['math-5',.465,.35,0,-.15],['math-10',.304,.53,.083,0]
]
;(async()=>{fs.mkdirSync(folder,{recursive:true});const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});const log={cases:[],errors:[],W,H}
try{
 const p=await browser.newPage({viewport:{width:W,height:H},hasTouch:small,reducedMotion:'reduce'});p.setDefaultTimeout(4600);const cdp=await p.context().newCDPSession(p)
 p.on('pageerror',e=>log.errors.push(e.message));const click=s=>p.locator(s).first().click(),d=p.locator('#lesson12'),base=pathToFileURL(path.join(site,'index.html')).href
 await p.goto(base);await click('.v11-studio');await p.waitForSelector('.g12-engine canvas');const filter=p.locator('[data-apparatus]');await filter.fill('磁场');if(!(await p.locator('.g12-card').count()))throw Error('实验室搜索失败');await filter.fill('');await click('[data-section="热学"]');await click('[data-section="全部"]');await click('[data-spot="1"]');await click('[data-demo=motion]');await click('[data-demo=reset]');await click('.g12-enter');await d.locator('.l12-model canvas').first().waitFor();if(Number(await d.locator('input[type=range]').inputValue())!==720)log.errors.push(['gallery','未保留参数']);await click('#lesson12 [data-act=close]');await p.waitForSelector('.g12-engine canvas')
 const wait=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 for(const [id,x0,y0,dx,dy] of cases.filter(v=>process.argv.length<3||process.argv.includes(v[0]))){
  await click(`.g12-card[data-study="${id}"]`);const web=d.locator('.l12-model canvas').first();await web.waitFor();await wait();const box=await web.boundingBox(),read=()=>d.locator('.l12-range-mini').textContent(),before=await read()
  const pt=await web.evaluate((el,[x0,y0])=>{
   const b=el.getBoundingClientRect(),X=x0*b.width+b.left,Y=y0*b.height+b.top
   // Find the closest grabbable surface to the initial visual estimate, not a control overlay.
   for(let r=0;r<Math.max(b.width,b.height)*.42;r+=5){for(let a=0;a<6.28;a+=Math.max(.13,6/(r+.3))){
    const x=X+r*Math.cos(a),y=Y+r*Math.sin(a);if(x<b.left||x>b.right||y<b.top||y>b.bottom)continue
    el.dispatchEvent(new PointerEvent('pointermove',{clientX:x,clientY:y,pointerType:'mouse',pointerId:85,bubbles:true}));if(el.style.cursor==='move')return [x,y,el.title]
   }}
  },[x0,y0]);if(!pt)log.errors.push([id,'找不到直接拖动的器材']);else{
   const [x,y,grip]=pt,X=x+dx*box.width,Y=y+dy*box.height
   if(small){for(let j=0;j<=8;j++)await cdp.send('Input.dispatchTouchEvent',{type:j===0?'touchStart':j===8?'touchEnd':'touchMove',touchPoints:j===8?[]:[{x:x+(X-x)*j/7,y:y+(Y-y)*j/7}]})}
   else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(X,Y,{steps:7});await p.mouse.up()}
   await wait();const after=await read();log.cases.push({id,before,after,grip});if(before===after)log.errors.push([id,grip,'读数未变',before,pt]);console.log(id,grip,before,after)
  }
  await click('#lesson12 [data-act=close]');await p.waitForSelector('.g12-engine canvas')
 }
}finally{await browser.close();fs.writeFileSync(path.join(folder,`hands-${W}.json`),JSON.stringify(log,null,2));console.log(log.errors);if(log.errors.length)process.exitCode=1}
})().catch(e=>{console.error(e);process.exitCode=1})
