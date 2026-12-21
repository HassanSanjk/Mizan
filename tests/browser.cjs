const { chromium } = require('playwright')
const { strict: assert } = require('node:assert')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const fs = require('node:fs')
const out = process.env.QA_DIR || 'qa'
fs.mkdirSync(out, { recursive: true })
;(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath:
      process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  })
  const errors = []
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true })
  p.setDefaultTimeout(4500)
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const url = (process.argv[2] || pathToFileURL(resolve('dist/index.html')).href) + '?lang=en'
  const button = (name, ctx = p) => ctx.getByRole('button', { name, exact: true }).first()
  const click = async (name, ctx) => button(name, ctx).click()
  const nav = async (i) => p.locator('.dash .sidebar .sideNav button').nth(i).click()
  const snap = async (name) => p.screenshot({ path: out + '/' + name + '.png' })
  const check = async (label) => {
    const issue = await p.evaluate(() => {
      const large = [
        ...document.querySelectorAll(
          'button,input,select,textarea,summary,h1,h2,h3,.card,.answer,.badge',
        ),
      ]
        .filter(
          (e) =>
            e.clientWidth > 0 &&
            e.scrollWidth > e.clientWidth + 3 &&
            e.type !== 'file' &&
            e.tagName !== 'INPUT' &&
            e.tagName !== 'TEXTAREA',
        )
        .map(
          (e) =>
            e.className +
            ' ' +
            e.textContent.slice(0, 35) +
            ' ' +
            e.scrollWidth +
            '/' +
            e.clientWidth,
        )
      const unnamed = [...document.querySelectorAll('button,[role=button],input,select,textarea')]
        .filter(
          (e) =>
            e.clientWidth &&
            !(e.textContent.trim() || e.getAttribute('aria-label') || e.closest('label')),
        )
        .map((e) => e.outerHTML.slice(0, 90))
      return { width: document.body.scrollWidth - innerWidth, large, unnamed }
    })
    if (issue.width > 0 || issue.large.length || issue.unnamed.length) errors.push([label, issue])
  }
  const resize = (w, h = 820) => p.setViewportSize({ width: w, height: h })
  async function profile(mode) {
    await click('Start assessment')
    if (await p.locator('dialog').count()) await click('Replace assessment')
    await p.locator('[name="name"]').fill('Atlas Labs')
    await p.locator('[name=industry]').selectOption({ index: 6 })
    await p.locator('[name=country]').fill('United Arab Emirates')
    await p.locator('[name=employees]').fill('19')
    await p.locator('[name=years]').fill('4')
    for (const key of ['revenue', 'model', 'structure'])
      await p.locator('[name=' + key + ']').selectOption({ index: 1 })
    await click('Continue')
    await p.locator('.mode').nth(mode).click()
    await click('Continue')
    await p.locator('[name=objective]').fill('Improve service')
    await p.locator('[name=challenge]').fill('Manual scheduling')
    await click('Continue')
  }
  try {
    await p.goto(url)
    await p.getByText('Explore Live Demo').first().waitFor()
    for (const w of [320, 375, 768, 844, 1024, 1440]) {
      await resize(w, w === 844 ? 390 : 900)
      await check('landing' + w)
    }
    await p.keyboard.press('Tab')
    assert.ok(await p.evaluate(() => document.activeElement.matches(':focus-visible')))
    await click('Explore Live Demo')
    await p.locator('.dash').waitFor()
    assert.equal(await p.locator('.meter strong').innerText(), '63')
    await snap('overview')
    await p.locator('.radarNode').nth(1).focus()
    await p.keyboard.press('Enter')
    await p.locator('dialog').waitFor()
    assert.match(await p.locator('dialog').innerText(), /60%/)
    await p.keyboard.press('Escape')
    assert.equal(await p.locator('dialog').count(), 0)
    await click('Review discrepancy')
    await p.locator('dialog select').first().selectOption('1')
    assert.equal(await p.locator('.bigNum').innerText(), '38/100')
    assert.equal(await p.locator('.meter strong').innerText(), '62')
    assert.equal(await p.getByText('Evidence discrepancy', { exact: true }).count(), 0)
    await p.keyboard.press('Escape')
    await p.reload()
    assert.equal(await p.locator('.meter strong').innerText(), '62')
    await click('Reset demo')
    await click('Reset demo', p.locator('dialog'))
    assert.equal(await p.locator('.meter strong').innerText(), '63')
    await nav(4)
    await p.locator('.source input').first().uncheck()
    await nav(0)
    assert.equal(await button('Review discrepancy').count(), 0)
    await nav(4)
    await p.locator('.source input').first().check()
    await nav(0)
    await click('Review discrepancy')
    await click('Open roadmap')
    await p.locator('.task input').first().check()
    await p.locator('.segmented button').nth(1).click()
    assert.match(await p.locator('.task').first().innerText(), /Schedule appraisal meetings between routes/)
    await nav(6)
    const promise = p.waitForEvent('download')
    await click('Download HTML')
    const download = await promise
    const reportPath = out + '/report.html'
    await download.saveAs(reportPath)
    const report = fs.readFileSync(reportPath, 'utf8')
    assert.match(report, /60%/)
    assert.ok(!report.includes('<script'))
    await p.pdf({ path: out + '/report.pdf', format: 'A4' })
    await nav(7)
    await click('Why is our HR score low?')
    assert.match(await p.locator('.exchange').innerText(), /60%/)
    await click('Create a 90-day transformation plan.')
    assert.match(await p.locator('.exchange').last().innerText(), /61–90/)
    await nav(3)
    assert.equal(await p.locator('.task input').first().isChecked(), true)
    console.log('Demo scoring, radar, persistence, reset, roadmap, report and chat passed')
    for (const lang of ['en', 'ar']) {
      if (lang === 'ar') await p.locator('.lang').first().click()
      for (const i of [0, 1, 2, 3, 4, 5, 6, 7]) {
        await resize(1320)
        await nav(i)
        for (const w of [320, 375, 768, 844, 1024, 1280, 1440]) {
          await resize(w, w === 844 ? 390 : 870)
          await check(lang + i + '@' + w)
        }
      }
    }
    await resize(375)
    await p.locator('.menuBtn').first().click()
    await p.locator('dialog .sideNav button').nth(1).click()
    await p.locator('.deptRow').nth(1).click()
    await check('AR mobile detail')
    await p.keyboard.press('Escape')
    await p.locator('.lang').first().click()
    await p.locator('.menuBtn').first().click()
    await click('Back to home', p.locator('dialog'))
    await resize(1330, 870)
    await profile(0)
    await snap('question')
    for (let i = 0; i < 18; i++) {
      await p.locator('.option').nth(2).click()
    }
    await p.locator('.drop').waitFor()
    await click('Analyze organization')
    assert.equal(await p.locator('.meter strong').innerText(), '50')
    await nav(1)
    await p.locator('.deptRow').first().click()
    await p.locator('dialog select').first().selectOption('5')
    await p.keyboard.press('Escape')
    await nav(0)
    assert.equal(await p.locator('.meter strong').innerText(), '52')
    await click('Back to home')
    console.log('Onboarding, 18-question quick assessment and edited result passed')
    await profile(1)
    await p.locator('.option').first().click()
    await click('Continue')
    await click('Save and exit')
    await p.reload()
    await click('Resume assessment')
    assert.match(await p.locator('.wizardForm').innerText(), /2 \/ 97/)
    await click('Back')
    assert.equal(await p.locator('.option').first().getAttribute('aria-pressed'), 'true')
    await click('Save and exit')
    await profile(2)
    const upload = p.locator('input[type=file]')
    await upload.setInputFiles({
      name: 'bad.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('no match'),
    })
    await p.getByText(/no recognized metrics/).waitFor()
    const pdfPage = await browser.newPage()
    await pdfPage.setContent('<p>Performance review completion,43%</p>')
    const pdf = await pdfPage.pdf({ format: 'A4' })
    await pdfPage.close()
    await upload.setInputFiles({ name: 'reviews.pdf', mimeType: 'application/pdf', buffer: pdf })
    await p.locator('.source').waitFor({ timeout: 9000 })
    assert.match(await p.locator('.source').innerText(), /43%/)
    await click('Remove reviews.pdf')
    await upload.setInputFiles({
      name: 'ops.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('Documented workflows: 57%'),
    })
    await p.locator('.source').waitFor()
    assert.match(await p.locator('.source').innerText(), /57%/)
    await click('Remove ops.txt')
    await click('Undo')
    await click('Remove ops.txt')
    if (process.env.XLSX_SAMPLE) {
      await upload.setInputFiles(resolve(process.env.XLSX_SAMPLE))
      await p.locator('.source').waitFor()
      assert.match(await p.locator('.source').innerText(), /43%/)
      await p.locator('.source .iconBtn').click()
    }
    await upload.setInputFiles(resolve('samples/HR-monthly-report.csv'))
    await p.locator('.source').waitFor()
    await click('Continue')
    assert.match(await p.locator('main').innerText(), /43%/)
    await p.locator('.option').nth(3).click()
    while (await p.locator('.wizard').count()) {
      const btn = p.locator('button[type=submit]')
      if ((await btn.innerText()) === 'Analyze organization') {
        await btn.click()
        break
      }
      await btn.click()
    }
    await click('Review discrepancy')
    assert.match(await p.locator('dialog').innerText(), /HR-monthly-report/)
    await p.keyboard.press('Escape')
    await click('Back to home')
    await click('Explore Live Demo')
    await click('Reset demo')
    await click('Reset demo', p.locator('dialog'))
    await click('Back to home')
    await click('Resume assessment')
    assert.match(await p.locator('.appHeader').innerText(), /Atlas Labs/)
    console.log(
      'Comprehensive follow-up, resume, file upload, extraction, contradiction and isolated demo reset passed',
    )
    console.log(JSON.stringify(errors, null, 2).slice(0, 3200))
    assert.equal(errors.length, 0)
  } catch (e) {
    console.log(
      'At',
      p.url(),
      (await p.locator('body').innerText()).slice(0, 680),
      errors.slice(0, 3),
    )
    await snap('failed')
    throw e
  } finally {
    await browser.close()
  }
})()
