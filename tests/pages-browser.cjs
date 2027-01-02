// Exercise the Pages build under the real project subpath. By default this
// serves a local build on loopback only. --live follows the public portal.
const { chromium } = require('playwright')
const { createServer } = require('node:http')
const { createHash } = require('node:crypto')
const { pathToFileURL } = require('node:url')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const live = process.argv.includes('--live')
const folder = path.resolve(process.env.PAGES_DIR || 'dist')
const result = path.resolve('test-results', live ? 'pages-live' : 'pages-local')
const site = 'https://hijiqimao.github.io/'
const prefix = '/xingqiong-classroom/'
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.css': 'text/css' }
function serve() {
  return createServer((req, res) => {
    const pathname = new URL(req.url, 'http://127.0.0.1').pathname
    const file = path.resolve(folder, decodeURIComponent(pathname.slice(prefix.length)) || 'index.html')
    if (!pathname.startsWith(prefix) || !file.startsWith(folder + path.sep) || !fs.statSync(file, {throwIfNoEntry:false})?.isFile()) {
      res.writeHead(404).end(); return
    }
    res.writeHead(200, {'Content-Type': types[path.extname(file)] || 'application/octet-stream'})
    fs.createReadStream(file).pipe(res)
  })
}
async function check() {
  fs.mkdirSync(result, {recursive:true})
  const server = live ? null : serve()
  if (server) await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const base = live ? new URL(prefix,site).href : `http://127.0.0.1:${server.address().port}${prefix}`
  const report = {base, errors:[], steps:[], requests:[]}
  const expected = process.env.EXPECT_APP || (!live && fs.readFileSync(path.join(folder,'index.html'),'utf8').match(/app\.js\?v=([a-f0-9]+)/)?.[1])
  let browser, p
  const step = id => { report.steps.push(id); console.log('ok',id) }
  const files = new Set()
  const listen = page => {
    page.setDefaultTimeout(live ? 45000 : 16000)
    page.on('pageerror',err => report.errors.push(err.message.slice(0,200)))
    page.on('console',msg => {if (msg.type()==='error') report.errors.push(msg.text().slice(0,200))})
    page.on('request',r => {if (/^https?:/.test(r.url()) && !r.url().startsWith(base)) report.errors.push(['external',r.url().slice(0,180)])})
  }
  try {
    browser = await chromium.launch({channel:process.env.CHANNEL||'chrome', args:['--enable-unsafe-swiftshader','--mute-audio']})
    const context = await browser.newContext({viewport:{width:1440,height:900},locale:'zh-CN',acceptDownloads:true})
    // The document and preloads can arrive before a popup Page is attached.
    context.on('response',r=>{
      if(!r.url().startsWith(base))return
      if(r.status()>=400)report.errors.push([r.status(),r.url().slice(0,180)])
      files.add(r.url().slice(base.length))
    })
    context.on('requestfailed',r=>{
      const error=r.failure()?.errorText
      if(r.url().startsWith(base)&&error!=='net::ERR_ABORTED')report.errors.push([error,r.url().slice(0,180)])
    })
    if (live) {
      const portal = await context.newPage()
      await portal.goto(site, {waitUntil:'domcontentloaded',timeout:60000})
      await portal.locator('#tab-classroom').click()
      const link = portal.locator('[aria-label="进入星穹课堂"]')
      assert.equal(await link.evaluate(el=>el.href),base)
      context.on('page',listen)
      const popup = portal.waitForEvent('popup')
      await link.click(); p=await popup
      await p.waitForURL(base,{waitUntil:'domcontentloaded'}); step('portal')
    } else {
      context.on('page',listen)
      p=await context.newPage(); await p.goto(base)
    }
    const loc=s=>p.locator(s).first(), click=s=>loc(s).click(), wait=s=>loc(s).waitFor(), hidden=s=>loc(s).waitFor({state:'hidden'})
    const shot=name=>p.screenshot({path:path.join(result,name+'.png'),animations:'disabled'})
    const exit=async()=>{
      if(await loc('#lesson12.l12-cinema').isVisible())await click('#lesson12 .l12-exit')
      await click('#lesson12 .l12-header [data-act=close]');await hidden('#lesson12')
    }
    report.title = await p.title();assert.equal(report.title,'星穹课堂 3.0')
    report.version = await loc('#orbit-engine').evaluate(n=>new URL(n.src).searchParams.get('v'))
    assert.match(report.version,/^[a-f0-9]{12}$/)
    if(expected)assert.equal(report.version,expected)
    const hash = bytes=>createHash('sha256').update(bytes).digest('hex')
    report.styleHash=hash(await loc('#orbit-skin').textContent())
    if(!live || process.env.PAGES_DIR) assert.equal(report.styleHash,hash(fs.readFileSync(path.join(folder,'style.css'))),'different release stylesheet')
    await wait('.v11-view canvas');await hidden('.sq-standby')
    assert.equal(await p.locator('.o12-paths button').count(),6)
    const decode = scope => p.locator(scope).evaluateAll(async list=>{
      await Promise.all(list.map(im=>im.decode()));return list.map(im=>im.naturalWidth)
    })
    const images = await decode('.v11-brand img,.sq-horizon,.o12-paths img')
    assert.equal(images.length,8);assert.ok(images.every(Boolean))
    const motion=await loc('[data-op=pause]').getAttribute('aria-label')
    if(motion==='暂停旋转')await click('[data-op=pause]')
    await p.mouse.move(0,0);await shot('home')
    for(const i of [1,2,3,4,0]){
      await click(`[data-slide="${i}"]`);await click('.sky-inspect');await wait('.sky-inspect[aria-pressed=true]')
    }
    await click('.sky-inspect');await click('[data-op=expand]');await wait('.v11-hero.expanded');await p.keyboard.press('Escape')
    await hidden('.v11-hero.expanded')
    for(const img of await p.locator('.sq-launches img,.v11-chapters img').all()){
      await img.scrollIntoViewIfNeeded();await p.waitForFunction(im=>im.naturalWidth>100,await img.elementHandle())
    }
    assert.equal((await decode('.sq-launches img,.v11-chapters img')).length,8);step('home')
    await click('[data-quick=compare]');await wait('.l12-model canvas[data-views="2"]');await wait('.pd-comparison output')
    report.readings = await p.locator('.pd-comparison output').allTextContents();assert.equal(report.readings.length,2)
    await shot('pair');await click('[data-podium=unpair]');await hidden('.pd-comparison')
    await click('#lesson12 [data-podium=board]:visible');await wait('.pd-ink-tools:visible')
    const r=await loc('.pd-ink-surface:visible').boundingBox()
    await p.mouse.move(r.x+r.width*.32,r.y+r.height*.45);await p.mouse.down()
    await p.mouse.move(r.x+r.width*.51,r.y+r.height*.6,{steps:10});await p.mouse.up()
    await click('.pd-ink-tools [data-podium=save]');await wait('.pd-ink-message:visible')
    assert.match(await loc('.pd-ink-message:visible').innerText(),/已存入/)
    await click('[data-podium=dismiss]');await exit();step('pair and notebook')
    await click('[data-quick=predict]');await click('[data-voters="2"]');await click('[data-poe=start]')
    for(const n of [0,1]) await p.locator(`[data-voter="${n}"] [data-lock]`).filter({hasText:'下沉'}).click()
    await click('[data-poe=observe]');await wait('.sq-witness');await wait('.sq-resolution')
    assert.equal(await p.locator('.sq-hit').count(),2);await click('#sq-assistant [data-sq=close]');await exit();step('prediction')
    await click('[data-quick=read]');await wait('.r12-points');await click('.l12-voice [data-read=read]')
    await click('[data-echo="0"]');await wait('.ra-lines .speaking')
    await exit();step('storybook')
    await click('[data-d10-page=plans]');await click('[data-sequence=open]');await click('[data-editor=demo]')
    await click('[data-template="2"]');await wait('[data-order="3"]')
    const [d]=await Promise.all([p.waitForEvent('download',{timeout:live?180000:30000}),click('[data-deck=pack]')])
    const output=path.join(result,'export.html');await d.saveAs(output);report.bytes=fs.statSync(output).size
    assert.ok(report.bytes>40000000);step('export')
    await p.close();p=null
    const offline=await browser.newContext({offline:true,viewport:{width:1280,height:720}})
    const off=await offline.newPage();listen(off)
    off.on('request',req=>{if(/^https?:/.test(req.url()))report.errors.push(['offline request',req.url().slice(0,160)])})
    await off.goto(pathToFileURL(output).href);await off.locator('#sq-slides[data-step="0"]').waitFor()
    await off.keyboard.press('PageDown');await off.locator('#sq-slides[data-step="1"]').waitFor()
    await off.keyboard.press('PageDown');await off.locator('#sq-assistant[open]').waitFor();await off.keyboard.press('Escape')
    await off.keyboard.press('PageDown');await off.locator('#sq-slides[data-step="3"]').waitFor()
    await off.frameLocator('#orbit-practice iframe').locator('body.focus').waitFor();step('reopened offline')
    await off.close();fs.unlinkSync(output)
    for(const file of ['',`app.js?v=${report.version}`,'covers/skydawn.webp','covers/desk-compare.webp','covers/desk-read.webp','covers/desk-predict.webp',
      'runtime/exports.js','runtime/portable.js','runtime/practice.js','runtime/media.js','runtime/textures.js']) assert.ok(files.has(file),file)
    assert.deepEqual(report.errors,[])
  } catch(e) {
    if(p&&!p.isClosed())await p.screenshot({path:path.join(result,'failed.png')}).catch(()=>{})
    console.error(report.errors.slice(0,6)); throw e
  } finally {
    report.requests=[...files];fs.writeFileSync(path.join(result,'result.json'),JSON.stringify(report,null,2))
    if(browser)await browser.close();server?.close()
    console.log(report.title,report.version,report.bytes,report.requests.length,'resources',report.errors.length,'errors')
  }
}
check().catch(e=>{console.error(e);process.exitCode=1})
