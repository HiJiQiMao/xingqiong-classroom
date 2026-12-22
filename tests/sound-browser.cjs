// Verify Web Audio with the browser's native oscillator and AudioContext. The
// wrapper records only frequencies and state transitions. No media is captured.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const root=path.resolve(process.env.SITE_TEST||'dist'),flat=process.argv.includes('--flat'),folder=process.argv.includes('--folder'),phone=process.argv.includes('--phone')
const file=pathToFileURL(path.join(root,folder?'index.html':'星穹课堂 1.0.html')).href
const rows=JSON.parse(fs.readFileSync(path.join(root,'runtime/catalog.json')))
;(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:flat?['--disable-webgl']:['--enable-unsafe-swiftshader']})
 const page=await browser.newPage({offline:true,locale:'zh-CN',hasTouch:phone,isMobile:phone,viewport:phone?{width:390,height:844}:{width:1366,height:768}})
 page.setDefaultTimeout(7000)
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
 await page.addInitScript(()=>{
  const Native=window.AudioContext
  window.measures=[]
  window.AudioContext=class extends Native{
   constructor(...args){super(...args);this.nodes=[];window.measures.push(this)}
   createOscillator(){const node=super.createOscillator();this.nodes.push(node);return node}
  }
 })
 const d=page.locator('#lesson12'),button=act=>d.locator(`[data-act=${act}]`).first(),listen=button('listen'),play=button('play'),value=d.locator('.l12-axis input')
 const click=el=>phone?el.tap():el.click(),move=t=>value.evaluate((el,v)=>{el.value=String(v*1000);el.dispatchEvent(new Event('input',{bubbles:true}))},t)
 const status=()=>page.evaluate(()=>window.measures.map(c=>({state:c.state,hz:c.nodes.map(n=>n.frequency.value)})))
 const open=async id=>{const part=rows.find(e=>e.id==='physics-'+id);await page.locator('[data-o12-search]').fill(part.title);await click(page.locator(`[data-study="${part.id}"]`).first());await listen.waitFor({state:'visible'});assert.equal(await d.locator('.l12-view').getAttribute('data-view'),flat?'flat':'3d')}
 const idle=async()=>{await page.waitForFunction(()=>window.measures.every(c=>c.state==='closed'));assert.equal(await listen.getAttribute('aria-pressed'),'false')}
 try{
  await page.goto(file);await page.locator('.o12-showcase').waitFor();await page.locator('[data-d10-page=courses]').first().evaluate(b=>b.click());await open(3)
  assert.deepEqual(await status(),[])
  await move(0);await click(listen);assert.deepEqual(await status(),[]);assert.equal(await play.getAttribute('aria-pressed'),'true');assert.match(await d.locator('.l12-readout').textContent(),/理想真空/)
  await click(listen);await idle();assert.equal(await play.getAttribute('aria-pressed'),'false')
  await move(1);await click(listen);assert.equal((await status()).at(-1).hz.length,30);await move(.47);await idle()
  await click(play);await click(listen);await click(listen);await idle();assert.equal(await play.getAttribute('aria-pressed'),'true');assert.equal(+await value.inputValue(),470)
  await click(play);await click(listen);await click(button('close'));await page.waitForFunction(()=>window.measures.every(c=>c.state==='closed'))
  await open(4);await move(0);await click(listen);assert.equal((await status()).at(-1).hz[0],660)
  await move(2/3);await idle();await click(listen);assert.equal((await status()).at(-1).hz[0],165)
  await page.waitForFunction(()=>document.querySelector('[data-act=listen]').getAttribute('aria-pressed')==='false');await idle()
  assert.equal(await play.getAttribute('aria-pressed'),'false');assert.match(await d.locator('.l12-readout').textContent(),/20 cm/)
  if(!flat)await click(button('flat'))
  await click(listen);await click(button('close'));await page.waitForFunction(()=>window.measures.every(c=>c.state==='closed'))
  await page.evaluate(()=>{window.AudioContext=undefined;window.webkitAudioContext=undefined});await open(3);await move(.5);await click(listen)
  await d.locator('.l12-notice').filter({hasText:'没有可用的声音输出'}).waitFor();await idle();await click(button('close'))
  const a=await status();assert.equal(a.length,6);assert.deepEqual(errors,[]);console.log(JSON.stringify({phone,folder,flat,contexts:a.length,closed:a.every(v=>v.state==='closed'),errors}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
