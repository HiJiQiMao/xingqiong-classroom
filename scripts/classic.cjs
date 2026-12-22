// Exercise each legacy station through the same gallery used by the new 3D models.
const { chromium } = require('playwright'),
  fs = require('fs'),
  path = require('path'),
  { pathToFileURL } = require('url'),
  assert = require('node:assert/strict')
const dir = path.resolve(process.env.CHECKS || 'test-results/classic'),
  url = pathToFileURL(path.resolve(process.env.SITE_TEST || 'dist', 'index.html')).href
const width = +(process.env.WIDTH || 1440),
  height = +(process.env.HEIGHT || 900),
  report = { errors: [], checks: [], width, height }
fs.mkdirSync(dir, { recursive: true })
;(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: width <= 900,
      reducedMotion: 'reduce',
    })
    p.setDefaultTimeout(5800)
    p.on('pageerror', (e) => report.errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') report.errors.push(m.text().slice(0, 245))
    })
    const shot = async (id, loc = p) => {
      await p.waitForTimeout(205)
      await loc.screenshot({
        path: path.join(dir, `${id}-${width}.jpg`),
        quality: 93,
        animations: 'disabled',
      })
    }
    const click = (sel) => p.locator(sel).first().click(),
      menu = async () => {
        await p.goto(url)
        await p.reload()
        await click('.v11-studio')
        await click('[data-section="经典实验"]')
        await p.locator('.lab11-card').first().waitFor()
      }
    await menu()
    const cards = p.locator('.lab11-card')
    assert.equal(await cards.count(), 9)
    const images = await cards.locator('img').evaluateAll(async (items) =>
      Promise.all(
        items.map(async (x) => {
          x.loading = 'eager'
          await x.decode()
          return x.naturalWidth
        }),
      ),
    )
    assert.deepEqual(images, Array(9).fill(1280))
    await shot('classic', p.locator('.g12-originals'))
    for (const id of ['rig', 'practice', 'all']) {
      await click(`.lab11-types label:has([value=${id}])`)
      assert.equal(await p.locator('.lab11-card:visible').count(), { rig: 6, practice: 3, all: 9 }[id])
    }
    for (let j = 0; j < 9; j++) {
      if (j) await menu()
      const button = p.locator('.lab11-card').nth(j),
        { d10Rig: rig, d10Practice: task } = await button.evaluate((el) => ({ ...el.dataset }))
      await button.click()
      const sel = rig ? `#studio[open][data-rig=${rig}]` : `#practicum[open][data-course=${task}]`
      await p.locator(sel).waitFor()
      await p.waitForTimeout(262)
      await shot(rig ? 'rig-' + rig : 'practice-' + task)
      if (rig === 'ohm') {
        for (const tick of [79, 80, 1000, 0]) {
          const row = await p.locator('#studio').evaluate((e, t) => {
            const seek = e.querySelector('.labSeek')
            seek.value = t
            seek.dispatchEvent(new Event('input', { bubbles: true }))
            seek.dispatchEvent(new Event('change', { bubbles: true }))
            return {
              text: e.querySelector('.liveTime').textContent,
              ammeter: e.querySelector('.pPin.ammeter').textContent,
              readings: Array.from(e.querySelectorAll('.readings b'), (b) => parseFloat(b.textContent)),
            }
          }, tick)
          assert.equal(row.ammeter, tick >= 80 ? 'I = 0.600 A' : '电路断开')
          assert.equal(row.text.includes('分压'), tick >= 80)
          assert.deepEqual(row.readings, tick >= 80 ? [0.6, 5.4] : [0, 0])
          if (tick === 80) await shot('rig-on')
        }
      }
      if (rig === 'lever' || rig === 'planets' || task === 'dilute') {
        const boxes = await p.locator(sel).evaluate((e) =>
          Object.fromEntries(
            [
              e,
              ...e.querySelectorAll(
                '.labBody,.rigConsole,.panelTabs,.controlPage,.rigFields,.rigControl,.rigResult,.consoleActions,.labMore,.pa-head,.pa-body,.pa-page,.pa-top,.pa-main,.pa-stage',
              ),
            ].map((n) => {
              const c = getComputedStyle(n),
                r = n.getBoundingClientRect()
              return [
                n.className || n.id,
                [
                  Math.round(r.y),
                  n.clientHeight,
                  n.scrollHeight,
                  c.gap,
                  c.paddingBlock,
                  c.display,
                  c.overflowY,
                ],
              ]
            }),
          ),
        )
        fs.writeFileSync(
          path.join(dir, `layout-${rig || task}-${width}.json`),
          JSON.stringify(boxes, null, 1),
        )
      }
      report.checks.push([
        rig || task,
        await p
          .locator(sel)
          .evaluate((e) => [e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight]),
      ])
      await p.keyboard.press('Escape')
    }
  } catch (e) {
    report.errors.push(String(e.stack).slice(0, 586))
  } finally {
    await b.close()
    fs.writeFileSync(path.join(dir, `classic-${width}.json`), JSON.stringify(report, null, 2))
    console.log(width, report.checks, report.errors)
    if (report.errors.length) process.exitCode = 1
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
