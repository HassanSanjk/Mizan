const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const fs = require('node:fs')
const output = process.env.QA_DIR || 'qa'
fs.mkdirSync(output, { recursive: true })
const url = process.argv[2] || pathToFileURL(resolve('dist/index.html')).href
;(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath:
      process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  })
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 950 } })
    const errors = [],
      calls = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('request', (r) => {
      if (/\/api\/(analyze|ask)|api\.groq\.com/.test(r.url())) calls.push(r.url())
    })
    p.setDefaultTimeout(6000)
    await p.goto(url + '?lang=ar', { timeout: 45000 })
    const name = 'شركة روافد الدروب للخدمات اللوجستية'
    assert.equal(await p.locator('html').getAttribute('dir'), 'rtl')
    await p.getByText(name).first().waitFor()
    await p.getByText('استكشف العرض التفاعلي').first().click()
    await p.locator('.dash').waitFor()
    assert.ok(p.url().endsWith('#saudi'))
    const nav = async (n) => p.locator('.sideNav button').nth(n).click()
    const title = async () => p.locator('.appHeader').innerText()
    assert.ok((await title()).includes(name))
    const summary = await p.locator('.summary').innerText()
    assert.match(summary, /96/)
    assert.match(summary, /60%/)
    assert.match(summary,/15%/)
    assert.match(summary,/تحليل بالذكاء الاصطناعي/)
    await p.screenshot({ path: output + '/sa-dashboard.png' })
    await p.getByText('مراجعة الفجوة').click()
    assert.match(await p.locator('dialog').innerText(), /الموارد-البشرية.csv/)
    await p.keyboard.press('Escape')
    await nav(4)
    assert.equal(await p.locator('.source').count(), 5)
    await p.locator('summary').click()
    const dl = p.waitForEvent('download')
    await p.locator('details button').first().click()
    const source = await dl
    assert.match(fs.readFileSync(await source.path(), 'utf8'), /144 من 240/)
    await nav(7)
    await p.locator('.suggestions button').nth(1).click()
    assert.match(await p.locator('.exchange').innerText(), /96/)
    assert.match(await p.locator('.exchange').innerText(), /تحليل مبدئي/)
    await nav(6)
    await p.pdf({
      path: output + '/Saudi-Executive-Report.pdf',
      format: 'A4',
      printBackground: true,
    })
    await nav(3)
    await p.locator('.task input').first().check()
    await p.goto(url + '?lang=en#demo')
    assert.match(await title(), /Al Noor/)
    await nav(3)
    assert.equal(await p.locator('.task input').first().isChecked(), false)
    await p.goto(url + '?lang=ar#saudi')
    await nav(3)
    assert.equal(await p.locator('.task input').first().isChecked(), true)
    await p.locator('.sideActions button').nth(1).click()
    await p.locator('dialog .danger').click()
    await nav(3)
    assert.equal(await p.locator('.task input').first().isChecked(), false)
    await nav(0)
    await p.setViewportSize({ width: 375, height: 820 })
    assert.equal(await p.evaluate(() => document.body.scrollWidth), 375)
    await p.screenshot({ path: output + '/sa-phone.png' })
    assert.deepEqual(errors, [])
    assert.deepEqual(calls, [])
    console.log(
      'Saudi Arabic demo verified, 5 sources, 96 outstanding, separate reset, report, rule-based consultant, zero advisory network calls.',
    )
  } finally {
    await browser.close()
  }
})()
