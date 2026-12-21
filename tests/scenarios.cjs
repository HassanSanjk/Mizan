const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const fx = require('./fixtures.cjs')
const out = process.env.QA_DIR || 'qa'
fs.mkdirSync(out, { recursive: true })
const origin = process.argv[2] || 'http://127.0.0.1:4173/'
const digits = /[\u0660-\u0669\u06f0-\u06f9]/
;(async () => {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  })
  const errors = []
  try {
    const page = async () => {
      const p = await browser.newPage({
        viewport: { width: 1366, height: 920 },
        reducedMotion: 'reduce',
      })
      p.setDefaultTimeout(5500)
      // This suite is always offline. tests/probe.mjs is the opt-in live browser suite.
      await p.route('**/api/**', (r) => r.fulfill({ json: { available: false } }))
      p.on('pageerror', (e) => errors.push(String(e)))
      return p
    }
    const shot = (p, n) => p.screenshot({ path: out + '/' + n + '.png' })
    const open = (p, h = '') => p.goto(origin + '?lang=en' + h, { timeout: 30000 })
    const load = async (p, a) => {
      await open(p)
      await p.evaluate((x) => localStorage.setItem('mizan1.draft', JSON.stringify(x)), a)
      await open(p, '#assessment')
      await p.reload()
      await p.locator('.dash').waitFor()
    }
    const nav = (p, n) => p.locator('.sidebar .sideNav button').nth(n).click()
    const text = (p) => p.locator('body').innerText()
    const print = async (p, file) => {
      await p.evaluate(() => {
        window.print = () => (window.printFired = true)
      })
      await p.locator('.reportButtons .primary').click()
      await p.waitForFunction(() => window.printFired)
      await p.emulateMedia({ media: 'print' })
      assert.equal(await p.locator('.sidebar').isVisible(), false)
      const clips = await p
        .locator('.paper')
        .evaluate(
          (el) =>
            [...el.querySelectorAll('article,td,p,.stdRow')].filter(
              (x) => x.clientWidth && x.scrollWidth > x.clientWidth + 2,
            ).length,
        )
      assert.equal(clips, 0)
      await p.pdf({
        path: out + '/' + file + '.pdf',
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
      })
      await p.emulateMedia({ media: 'screen' })
    }
    const p = await page()
    await open(p)
    await p.locator('.hero .ctas .primary').click()
    const input = (k) => p.locator('[name=' + k + ']')
    await input('name').fill('CarePoint Clinic')
    await input('country').fill('Saudi Arabia')
    await input('employees').fill('15')
    for (const [k, index] of [
      ['industry', 2],
      ['structure', 4],
      ['revenue', 1],
      ['model', 1],
    ])
      await input(k).selectOption({ index })
    await input('years').fill('201')
    assert.ok(await input('years').evaluate((e) => e.validity.rangeOverflow))
    await input('years').fill('4')
    const submit = () => p.locator('button[type="submit"]').click()
    await submit()
    await p.locator('.mode').nth(1).click()
    await submit()
    const clinic = fx.example(true)
    await input('challenge').fill(clinic.profile.challenge)
    await input('objective').fill(clinic.profile.objective)
    assert.equal(await p.locator('.lens select').inputValue(), 'cmmi_iso9001_2026')
    await p.locator('.scopeHead button').click()
    await submit()
    assert.match(await text(p), /Select at least one/)
    for (const d of clinic.scope) await p.locator('.scopeGrid label').nth(d).click()
    assert.equal(await p.locator('.error').innerText(), '')
    await submit()
    const actual = []
    for (let i = 0; i < 36; i++) {
      actual.push(await p.locator('h1.question').innerText())
      assert.match(await text(p), /CMMI-aligned maturity/)
      assert.match(await text(p), /ISO 9001:2026/)
      if (i % 9 === 8) assert.match(await text(p), /Adaptive follow-up/)
      await p.locator('.option').first().click()
      await submit()
    }
    assert.doesNotMatch(actual.join(' '), /warehouse|deliver(y|ies)|fleet|dispatch/i)
    assert.match(actual.join(' '), /infection-control/i)
    await submit()
    await p.locator('.summary').waitFor()
    assert.equal(await p.locator('.meter strong').innerText(), '0')
    assert.match(await text(p), /Self-reported · Unverified/)
    assert.doesNotMatch(await p.locator('.summary').innerText(), /leads|leader/i)
    assert.match(await p.locator('.summary').innerText(), /foundational/)
    assert.match(await text(p), /Paper patient records/)
    assert.match(await text(p), /no infection-control training/)
    await shot(p, 'clinic')
    for (let i = 0; i < 4; i++) {
      const axis = p.locator('.radarNode').nth(i)
      await axis.click()
      await p.locator('dialog').waitFor()
      await p.keyboard.press('Escape')
      await axis.press('Space')
      await p.locator('dialog').waitFor()
      await p.keyboard.press('Escape')
    }
    await nav(p, 3)
    assert.doesNotMatch(await text(p), /HR director|finance director/i)
    await nav(p, 6)
    assert.match(await text(p), /No practices rated/)
    await print(p, 'clinic')
    console.log(
      'B passed: all 36 clinic questions, validation, empty state, mouse/keyboard axes, print',
    )
    await p.close()
    const m = await page()
    const a = fx.example()
    let sent = 0
    await m.route('**/api/analyze', async (r) => {
      sent++
      const body = r.request().postDataJSON()
      assert.equal(body.mainChallenges, a.profile.challenge)
      if (body.language === 'ar') return r.fulfill({ status: 429, json: { available: false } })
      await r.fulfill({ json: { available: true, report: fx.sampleReport } })
    })
    await load(m, a)
    await m.getByText('AI Analysis', { exact: true }).first().waitFor()
    assert.match(await text(m), /driver turnover/i)
    assert.match(await text(m), /security policy/i)
    assert.doesNotMatch(await text(m), /Simulated AI/)
    const rows = await m.locator('.readiness .stdRow:not(.stdHeader)').allInnerTexts()
    const ids = fx.questions(a)
    assert.equal(rows.length, 7)
    for (let i = 0; i < 7; i++) {
      const list = ids.filter((id) => fx.clauseOf(id) === i + 4 && a.answers[id] > 0)
      const expected = list.length
        ? Math.round(list.reduce((n, id) => n + 25 * (a.answers[id] - 1), 0) / list.length)
        : null
      if (expected === null) assert.match(rows[i], /Not Assessed/)
      else
        assert.equal(
          await m.locator('.readiness .stdRow:not(.stdHeader) b').nth(i).innerText(),
          String(expected),
        )
    }
    const avg = a.scope
      .map((d) => ids.filter((id) => Number(id.split('.')[0]) === d))
      .map((l) => l.reduce((n, id) => n + (a.answers[id] - 1) * 25, 0) / l.length)
    assert.equal(
      await m.locator('.meter strong').innerText(),
      String(Math.round(avg.reduce((n, x) => n + x) / 4)),
    )
    await nav(m, 6)
    assert.doesNotMatch(await text(m), /\bcertified\b|ISO compliant|audit-ready/i)
    await print(m, 'en')
    await m.reload()
    await m.getByText('AI Analysis', { exact: true }).first().waitFor()
    assert.equal(sent, 1)
    await m.locator('.appHeader .lang').click()
    await m.locator('.summary .noPrint button').click()
    await m.waitForFunction(() => document.body.innerText.includes('غير متاح'))
    assert.equal(sent, 2)
    await nav(m, 6)
    assert.doesNotMatch(await text(m), digits)
    await print(m, 'ar')
    await m.locator('.appHeader .lang').click()
    await nav(m, 0)
    assert.equal(sent, 2)
    await nav(m, 7)
    let chat = 0
    await m.route('**/api/ask', async (r) => {
      chat++
      await r.fulfill({ status: 429, json: { available: false } })
    })
    await m.locator('.consultant .suggestions button').first().click()
    await m.locator('.exchange').waitFor()
    assert.match(await text(m), /Rule-based Fallback/)
    assert.ok(await m.locator('.chatInput button').isDisabled())
    assert.equal(chat, 1)
    await m.close()
    console.log(
      'A and D passed with fixture response: deterministic exact scores, cache, 429, ISO rollups',
      rows,
    )
    const x = await page()
    await x.route('**/api/analyze', (r) => r.fulfill({ json: { available: false } }))
    await load(x, { ...a, frameworkLens: 'cmmi_only' })
    for (const i of [0, 1, 2, 3, 6]) {
      await nav(x, i)
      assert.doesNotMatch(await text(x), /ISO 9001/)
    }
    await x.close()
    const y = await page()
    for (const lang of ['en', 'ar']) {
      await y.goto(origin + '?lang=' + lang + '#tour')
      for (let i = 0; i < 7; i++) {
        await y.locator('.scene').waitFor()
        if (i === 1)
          for (let j = 0; j < 5; j++) {
            await y.locator('.scene select').selectOption(String(j))
            await y.locator('.scene summary').first().click()
            if (lang === 'en') assert.doesNotMatch(await text(y), /[\u0600-\u06ff]/)
          }
        assert.doesNotMatch(await text(y), digits)
        if (lang === 'en') assert.doesNotMatch(await text(y), /[\u0600-\u06ff]/)
        await y.locator('.tourControls .primary').click()
      }
      if (lang === 'ar')
        for (let i = 0; i <= 10; i++) {
          await nav(y, i)
          assert.doesNotMatch(await text(y), digits)
        }
    }
    console.log('C passed: both tours, all documents, Arabic screens, no Eastern digits, CMMI-only')
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})()
