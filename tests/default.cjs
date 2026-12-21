const { chromium } = require('playwright')
const assert = require('node:assert/strict'),
  { resolve } = require('node:path'),
  { pathToFileURL } = require('node:url')
const url = process.argv[2] || pathToFileURL(resolve('dist/index.html')).href
;(async () => {
  const b = await chromium.launch({
    headless: true,
    executablePath:
      process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  })
  try {
    for (const width of [390, 1440, 320]) {
      const p = await b.newPage({
        viewport: { width, height: width === 1440 ? 900 : 844 },
        reducedMotion: 'reduce',
      })
      const errors = []
      p.on('pageerror', (e) => errors.push(e.message))
      p.on('request', (r) => {
        if (r.url().startsWith('http') && r.resourceType() !== 'document') errors.push(r.url())
      })
      await p.addInitScript(() => localStorage.setItem('mizan1.ar', 'true'))
      p.setDefaultTimeout(6000)
      await p.goto(url, { timeout: 35000 })
      const loc = (s) => p.locator(s)
      await loc('.hero .ctas button:last-child').click()
      await loc('.story h1').waitFor()
      assert.equal(await loc('html').getAttribute('dir'), 'rtl')
      assert.match(await loc('.scene').innerText(), /روافد الدروب/)
      const fonts = await p.evaluate(async () => {
        await document.fonts.ready
        return Array.from(document.fonts)
          .filter((f) => f.status === 'loaded')
          .map((f) => [f.family, f.weight])
      })
      assert.ok(fonts.some((f) => f[0] === 'IBM Plex Sans Arabic'))
      console.log(width, fonts.length, 'fonts loaded')
      for (let i = 0; i < 7; i++) {
        await p.evaluate(() => document.fonts.ready)
        const fit = await p.evaluate(() => ({
          win: document.documentElement.scrollWidth,
          over: [
            ...document.querySelectorAll(
              '.tour button:not(.journey button),.tour h1,.tour h2,.tour small,.tour strong,.tour p',
            ),
          ]
            .filter((x) => x.clientWidth && x.scrollWidth > x.clientWidth + 3)
            .map((x) => x.textContent.slice(0, 30)),
        }))
        if (fit.win > width || fit.over.length) errors.push([i, fit])
        await loc('.tourControls .primary').click()
      }
      await loc('.dash').waitFor()
      await loc('.appHeader .lang').click()
      await p.goto(url + '?utm_source=whatsapp', { timeout: 35000 })
      await loc('.hero .ctas button:last-child').click()
      await loc('.story h1').waitFor()
      assert.equal(await loc('html').getAttribute('dir'), 'rtl')
      await loc('.tourTop .brand').click()
      await loc('.landing').waitFor()
      await p.reload({ timeout: 35000 })
      await loc('.landing').waitFor()
      assert.deepEqual(errors, [])
      await p.close()
    }
  } finally {
    await b.close()
  }
})()
