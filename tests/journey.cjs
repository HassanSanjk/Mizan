const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  fs = require('node:fs')
const { pathToFileURL } = require('node:url'),
  { resolve } = require('node:path')
const out = process.env.QA_DIR || '../qa-new'
fs.mkdirSync(out, { recursive: true })
const site = process.argv[2] || pathToFileURL(resolve('dist/index.html')).href
;(async () => {
  const b = await chromium.launch({
    headless: true,
    executablePath:
      process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  })
  const errors = []
  try {
    for (const [lang, width] of [
      ['ar', 1366],
      ['ar', 390],
      ['en', 320],
      ['en', 1280],
    ]) {
      const ctx = await b.newContext({
        viewport: { width, height: width < 500 ? 844 : 820 },
        acceptDownloads: true,
      })
      const p = await ctx.newPage()
      p.setDefaultTimeout(10000)
      p.on('pageerror', (e) => errors.push(e.message))
      p.on('request', (r) => {
        if (
          /^https?:/.test(r.url()) &&
          r.resourceType() !== 'document' &&
          !r.url().endsWith('/api/analyze')
        )
          errors.push(r.url())
      })
      const goto = async (hash) => p.goto(site + '?lang=' + lang + hash, { timeout: 30000 })
      const loc = (x) => p.locator(x),
        click = (x) => loc(x).first().click(),
        shot = (n) => p.screenshot({ path: out + '/' + lang + width + '-' + n + '.png' })
      const fit = async (n) => {
        const w = await p.evaluate(() => document.documentElement.scrollWidth)
        if (w > width) errors.push([lang, width, n, w])
      }
      if (width >= 1000) {
        await goto('')
        await shot('home')
        await click('.hero .ctas button:last-child')
      } else await goto(lang === 'ar' ? '#tour' : '#tour-en')
      for (let i = 0; i < 7; i++) {
        await loc('.scene').waitFor()
        assert.equal(await loc('.journey [aria-current]').count(), 1)
        await fit(i)
        if (i === 1) {
          const select = loc('.scene select')
          for (let j = 0; j < 5; j++) {
            await select.selectOption(String(j))
            assert.ok((await loc('.docFact').count()) > 0)
          }
          await select.selectOption('0')
          await click('.docFact summary')
        }
        if (i === 2) {
          let prev = await loc('.facts').innerText()
          await click('.ratingKeys button')
          assert.notEqual(prev, await loc('.facts').innerText())
        }
        if (i === 3) {
          await click('summary')
          assert.match(await loc('.scene').innerText(), /96/)
        }
        if (i === 4) {
          await loc('.scene input').last().fill('220')
          assert.match(await loc('.budget').innerText(), /21,120/)
        }
        if (i === 5) await click('.tourTask input')
        if (i === 6) assert.match(await loc('.facts').innerText(), /1\/3/)
        await p.waitForTimeout(260)
        await shot(i)
        await click('.tourControls .primary')
      }
      await loc('.dash').waitFor()
      await fit('dash')
      await click('.pageTools .primary')
      await click('.journey button:nth-child(5)')
      await click('.tourDeep')
      await loc('.metricBars').waitFor()
      await fit('sim')
      await shot('sim')
      const before = await loc('.facts').innerText()
      await loc('.analysisBox select').nth(1).selectOption('5')
      assert.notEqual(before, await loc('.facts').innerText())
      await click('.pageTools .primary')
      assert.equal(await loc('.journey button:nth-child(5)').getAttribute('aria-current'), 'step')
      await click('.tourTop .btn')
      const go = async (i) => {
        if (width < 1000) {
          await click('.appHeader .menuBtn')
          await p.waitForTimeout(400)
          await loc('dialog .sideNav button').nth(i).click()
        } else await loc('.dash .sidebar .sideNav button').nth(i).click()
      }
      await go(9)
      await fit('brief')
      await shot('brief')
      await click('.analysisBox > button.btn')
      await go(10)
      await fit('team')
      await loc('.analysisBox input').first().fill('Test Lead')
      const download = async (page, sel, name) => {
        const evt = page.waitForEvent('download')
        await page.locator(sel).first().click()
        await (await evt).saveAs(resolve(out, name))
        return resolve(out, name)
      }
      const form = await download(p, '.analysisBox .primary', 'form.html')
      const m = await ctx.newPage()
      await m.goto(pathToFileURL(form).href)
      for (const element of await m.locator('select').all()) await element.selectOption('5')
      const response = await download(m, 'button', 'answers.json')
      const upload = loc('.analysisBox [type=file]')
      await upload.setInputFiles(form)
      await loc('.analysisBox [role=status]:not(:empty)').waitFor()
      await upload.setInputFiles(response)
      await loc('.deltaRow').first().waitFor()
      await click('.analysisBox .inline .primary')
      await go(9)
      assert.match(await loc('.deltaRow').nth(1).innerText(), /100/)
      await go(0)
      await loc('.summary').waitFor()
      await ctx.close()
      console.log('Passed', lang, width)
    }
    console.log('Issues', errors)
    assert.deepEqual(errors, [])
  } finally {
    await b.close()
  }
})()
