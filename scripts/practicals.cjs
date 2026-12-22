// Direct manipulation plus independent replay. Tests are run against the offline build.
const { chromium } = require('playwright'),
  fs = require('fs'),
  path = require('path'),
  { pathToFileURL } = require('url'),
  assert = require('node:assert/strict')
const width = +(process.env.WIDTH || 1440),
  height = +(process.env.HEIGHT || 900),
  noGL = process.env.NO_GL === '1',
  touch = width < 900
const dir = path.resolve(process.env.CHECKS || 'test-results/practicals'),
  url = pathToFileURL(path.resolve(process.env.SITE_TEST || 'dist', 'index.html')).href
const report = { width, height, noGL, errors: [], warnings: [], checks: [] },
  suffix = `${width}${noGL ? '-flat' : ''}`
fs.mkdirSync(dir, { recursive: true })
;(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  const p = await b.newPage({ viewport: { width, height }, hasTouch: touch, reducedMotion: 'reduce' })
  p.setDefaultTimeout(4200)
  p.on('pageerror', (e) => report.errors.push(e.message))
  p.on('console', (m) => {
    if (['error', 'warning'].includes(m.type()))
      report[m.type() === 'warning' ? 'warnings' : 'errors'].push(m.text().slice(0, 240))
  })
  if (noGL)
    await p.addInitScript(() => {
      const native = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
        return kind.includes('webgl') ? null : native.call(this, kind, ...args)
      }
    })
  const cdp = await p.context().newCDPSession(p),
    loc = (sel) => p.locator('#practicum ' + sel).first(),
    click = (id) => loc(`[data-pr="${id}"]`).click(),
    text = (sel) => loc(sel).textContent()
  const shot = async (id) => {
    await p.waitForTimeout(115)
    await p.screenshot({ path: path.join(dir, `${id}-${suffix}.jpg`), quality: 94, animations: 'disabled' })
  }
  const point = async (x, y) =>
    loc('.pa-art').evaluate(
      (n, v) => {
        const p = new DOMPoint(...v).matrixTransform(n.getScreenCTM())
        return [p.x, p.y]
      },
      [x, y],
    )
  async function drag(start, end) {
    await loc('.pa-art').scrollIntoViewIfNeeded()
    const [x, y] = await point(...start),
      [X, Y] = await point(...end)
    if (touch) {
      for (let j = 0; j <= 6; j++)
        await cdp.send('Input.dispatchTouchEvent', {
          type: j === 0 ? 'touchStart' : j === 6 ? 'touchEnd' : 'touchMove',
          touchPoints: j === 6 ? [] : [{ x: x + ((X - x) * j) / 5, y: y + ((Y - y) * j) / 5 }],
        })
    } else {
      await p.mouse.move(x, y)
      await p.mouse.down()
      await p.mouse.move(X, Y, { steps: 5 })
      await p.mouse.up()
    }
  }
  async function checkCanvas() {
    assert.equal(await p.locator('#practicum .pa-webgl:visible').count(), noGL ? 0 : 1)
  }
  async function replay(id, step, read) {
    await click('log')
    await click('replay0')
    await checkCanvas()
    await loc('.pa-timeline input').evaluate((el, k) => {
      el.value = k
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }, step)
    assert.match(await text('.pa-readback'), read)
    await shot(id + '-record')
    await click('previousRecord')
    await click('nextRecord')
    await click('endReplay')
    await click('restore0')
    await checkCanvas()
    report.checks.push(id + '-replay')
  }
  try {
    await p.goto(url)
    await p.locator('.v11-studio').click()
    await p.locator('[data-section="经典实验"]').click()
    await p.locator('.lab11-card[data-d10-practice=molecules]').click()
    await loc('.pa-art').waitFor()
    await checkCanvas()
    await click('pick1')
    await click('begin')
    await click('element1')
    await click('site1')
    assert.match(await text('.pa-help'), /氧原子/)
    await click('element0')
    const site = (idx) =>
      loc(`[data-site="${idx}"] circle`).evaluate((e) => [+e.getAttribute('cx'), +e.getAttribute('cy')])
    const before = await site(0)
    await drag([106, 149], before)
    assert.match(await text('.pa-values > div:nth-child(2) strong'), /^1/)
    await drag([456, 251], [511, 260])
    assert.notDeepEqual(before, await site(0))
    await click('left')
    await click('right')
    await click('undo')
    assert.match(await text('.pa-values > div:nth-child(2) strong'), /^0/)
    await loc('[data-site="0"]').click()
    for (const n of [1, 2, 3]) await click('site' + n)
    await click('frame')
    await click('frame')
    await click('site0')
    await click('site2')
    await shot('molecule')
    assert.match(await text('.pa-values'), /109.47°/)
    await click('front')
    await shot('front')
    const [a, c] = await Promise.all([site(0), site(2)])
    const theta =
      (Math.acos(((a[0] - 470) * (c[0] - 470) + (a[1] - 254) * (c[1] - 254)) / 205 ** 2) * 180) / Math.PI
    assert.equal(theta.toFixed(2), '109.47')
    report.checks.push('molecule')
    await click('verify')
    assert.match(await text('.pa-body'), /109.47°/)
    await replay('molecule', 5, /109.47°/)
    await click('reset')
    await checkCanvas()
    await click('go-projectile')
    await checkCanvas()
    await click('pick2')
    await click('begin')
    await drag([89, 133], [89, 51])
    assert.match(await text('.pa-values > div strong'), /2.00/)
    await click('gear2')
    await click('fire')
    await loc('#paScrub').waitFor()
    await checkCanvas()
    const set = async (sel, value) =>
      loc(sel).evaluate((x, v) => {
        x.value = v
        x.dispatchEvent(new Event('input', { bubbles: true }))
      }, value)
    await set('#paScrub', 50)
    assert.match(await text('#paTimer'), /0.319/)
    assert.match(await text('.pa-help'), /0.500 m/)
    assert.equal(await loc('#paCursor').getAttribute('visibility'), 'hidden')
    await shot('flight')
    await click('land')
    assert.match(await text('#paTimer'), /0.639/)
    assert.equal(await loc('#paCursor').getAttribute('visibility'), 'visible')
    await drag([328, 310], [153 + 175 * 2.55, 310])
    assert.ok(Math.abs(2.55 - parseFloat(await text('#paReading'))) < 0.025)
    await set('#paRuler', 2.5)
    await drag([790, 218], [755, 218])
    assert.ok(Math.abs(2.55 - parseFloat(await text('#paReading'))) < 0.01)
    await loc('#paV').fill('4.00')
    await shot('ruler')
    await click('verify')
    assert.match(await text('.pa-body'), /测量合格/)
    report.checks.push('projectile')
    await replay('projectile', 50, /0.500 m/)
    await click('reset')
    await click('go-dilute')
    await checkCanvas()
    await click('pick0')
    await click('begin')
    await drag([149, 320], [463, 235])
    assert.equal(await text('#paMass'), '150.0 g')
    await click('undo')
    assert.equal(await text('#paMass'), '100.0 g')
    await click('dose0')
    await click('add')
    assert.equal(await text('#paMass'), '101.0 g')
    await click('undo')
    await click('dose2')
    await click('add')
    await click('verify')
    assert.match(await text('.pa-help'), /还需加水 150 g/)
    for (let k = 0; k < 3; k++) await click('add')
    assert.equal(await text('#paMass'), '300.0 g')
    await shot('beaker')
    await click('sample')
    assert.match(await text('.pa-help'), /整杯/)
    await shot('whole')
    await loc('[data-part=sample]').click()
    assert.match(await text('.pa-help'), /100 g/)
    await click('verify')
    assert.match(await text('.pa-body'), /10%/)
    report.checks.push('dilute')
    await replay('dilute', 2, /15.00%/)
    assert.equal(await text('#paMass'), '300.0 g')
    await click('reset')
    await click('pick0')
    await click('begin')
    await p.emulateMedia({ reducedMotion: 'no-preference' })
    await click('add')
    await p.waitForTimeout(382)
    await shot('pour')
    await p.waitForFunction(() => document.querySelector('#paMass').textContent === '150.0 g')
    assert.equal(await text('#paMass'), '150.0 g')
    await click('add')
    await click('undo')
    assert.equal(await text('#paMass'), '150.0 g')
    await click('add')
    await click('go-molecules')
    await p.waitForTimeout(160)
    await checkCanvas()
    report.checks.push('animated')
    await click('back')
    assert.equal(await p.locator('#practicum[open]').count(), 0)
  } catch (e) {
    report.errors.push(String(e.stack).slice(0, 750))
    await shot('failure').catch(() => {})
  } finally {
    await b.close()
    fs.writeFileSync(path.join(dir, `checks-${suffix}.json`), JSON.stringify(report, null, 2))
    console.log(report)
    if (report.errors.length) process.exitCode = 1
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
