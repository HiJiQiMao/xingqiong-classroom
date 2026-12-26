// Measure the real visible teaching surface, not its surrounding dialog. This also
// provides repeatable before/after screenshots in an isolated, offline profile.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
async function measure() {
  const { chromium } = require('playwright')
  const baseline = process.argv.includes('--baseline')
  const out = process.env.CHECKS || `test-results/upgrade/${baseline ? 'before' : 'after'}`
  const url = pathToFileURL(path.resolve(process.env.ORBIT_INTEGRATED_FILE || 'dist/星穹课堂 2.0.html')).href
  const browser = await chromium.launch({channel:process.env.CHANNEL || 'chrome', args:['--enable-unsafe-swiftshader']})
  const errors = [], measurements = []
  const screenshots = !process.argv.includes('--no-images')
  fs.mkdirSync(out, {recursive:true})
  try {
    const page = await browser.newPage({ offline:true, reducedMotion:'reduce', locale:'zh-CN' })
    page.setDefaultTimeout(15000)
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => {if (message.type()==='error') errors.push(message.text().slice(0,170))})
    page.on('request', request => {if (/^(https?:|file:)/.test(request.url()) && request.url().split('#')[0] !== url) errors.push(request.url().slice(0,120))})
    const settle = () => page.evaluate(()=>new Promise(resolve => requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))))
    const cases = ['physics-31','physics-84','math-1','bio-1','chem-2','english-0','geo-24']
    for (const [width,height] of [[1280,720],[1920,1080],[390,844],[844,390]]) {
      await page.setViewportSize({width,height})
      await page.goto(url)
      await page.locator('.o12-showcase').waitFor()
      await settle()
      const start = await page.evaluate(()=>({dcl:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),paint:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0)}))
      const rows = JSON.parse(fs.readFileSync('dist/runtime/catalog.json','utf8'))
      await page.locator('[data-d10-page=courses]').first().evaluate(b=>b.click())
      for (const id of cases) {
        const name = rows.find(r=>r.id===id).title
        await page.locator('[data-o12-search]').fill(name)
        const entry = page.locator(`[data-study="${id}"]`).first()
        await entry.waitFor()
        const now = Date.now()
        await entry.evaluate(b=>b.click())
        const live = page.locator('#lesson12 .l12-live')
        await live.waitFor()
        await settle()
        const opened = Date.now()-now
        if(screenshots && width===1280)await page.screenshot({path:path.join(out,`${width}-${id}-prep.png`)})
        await page.locator('#lesson12 .l12-header [data-act=focus]').first().click()
        await settle()
        const metric = await live.evaluate(node=>{
          const rect=node.getBoundingClientRect(), clip=(a,b)=>Math.max(0,Math.min(b,a))
          const area=(clip(rect.right,innerWidth)-clip(rect.left,innerWidth))*(clip(rect.bottom,innerHeight)-clip(rect.top,innerHeight))
          const visible = e=>e.getClientRects().length && getComputedStyle(e).visibility==='visible'
          const controls=[...document.querySelectorAll('#lesson12 button')].filter(visible)
          const small = controls.filter(e=>e.offsetHeight<40).length
          const outside = controls.filter(el=>{const b=el.getBoundingClientRect();return b.left< -2||b.right>innerWidth+2||b.top < -2||b.bottom>innerHeight+2}).filter(e=>!e.closest('[data-scrollable]')).map(e=>(e.title||e.textContent).trim().slice(0,24))
          return {area:+(area*100/(innerWidth*innerHeight)).toFixed(1),small,outside,stage:[Math.round(rect.width),Math.round(rect.height)]}
        })
        measurements.push({width,height,id,opened,...metric,...start})
        if (screenshots && (width===1280 || ['physics-31','english-0'].includes(id)))await page.screenshot({path:path.join(out,`${width}-${id}.png`)})
        await page.keyboard.press('Escape')
        await page.locator('#lesson12 .l12-header [data-act=close]').first().click()
        await live.waitFor({state:'hidden'})
      }
      const rowsAtWidth=measurements.filter(r=>r.width===width)
      console.log(width,rowsAtWidth.map(r=>r.id+'='+r.area+'%').join(' '), 'small controls',rowsAtWidth.reduce((a,r)=>a+r.small,0))
    }
    const misses=measurements.filter(r=>r.width>=1280 && r.area<75)
    if(!baseline)assert.deepEqual(misses,[], 'immersive control-free stage area')
    assert.deepEqual(errors,[])
  }finally{
    fs.writeFileSync(path.join(out,'metrics.json'),JSON.stringify({measurements,errors},null,2))
    await browser.close()
  }
}
if(!process.env.NODE_TEST_CONTEXT && require.main===module)measure().catch(e=>{console.error(e);process.exitCode=1})
