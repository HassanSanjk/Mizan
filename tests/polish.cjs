const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const fx = require('./fixtures.cjs')
const samples = require('../src/data/demo-synthesis.json')
const url = process.argv[2] || 'http://127.0.0.1:4173/'
const demo = fx.demo(true)
const invalid = /UKAS|%96%|%%|وتكرار|وتفاوت|[\u0660-\u0669\u06f0-\u06f9]/
const noisy = {
  ...demo,
  profile: {
    ...demo.profile,
    challenge: 'وقت المراجعة، وتكرار القيد, و تفاوت الرد، وصول الطلبات، وضع الخطط',
    objective: 'نسبة %96%',
  },
}
assert.deepEqual(
  fx.commitments(noisy, fx.analyze(noisy), fx.translate(true)).map((n) => n.challenge),
  ['وقت المراجعة', 'تكرار القيد', 'تفاوت الرد', 'وصول الطلبات', 'وضع الخطط', 'نسبة 96%'],
)
for (const lang of ['ar', 'en']) {
  const ar = lang === 'ar',
    a = { ...fx.localized(demo, ar), files: fx.sampleFiles(demo, ar) }
  const s = fx.analyze(a)
  const fixture = samples[lang]
  assert.equal(fixture.key, fx.cacheKey(a, ar))
  assert.equal(fixture.model, 'openai/gpt-oss-120b')
  assert.equal(fx.compact(a, s, fx.translate(ar), ar).scores.maturityLevel, 3)
  assert.equal(fx.band(s.score), 3)
  assert.match(fx.summary(a, s, fx.translate(ar)), /15%/)
  const other = { ...a, profile: { ...a.profile, challenge: 'changed' } }
  assert.notEqual(fx.cacheKey(other, ar), fixture.key)
  assert.notEqual(fx.cacheKey({ ...a, answers: { ...a.answers, '1.0': 1 } }, ar), fixture.key)
  assert.notEqual(fx.cacheKey({ ...a, files: [] }, ar), fixture.key)
}
;(async () => {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  })
  const p = await browser.newPage({
    viewport: { width: 1440, height: 925 },
    reducedMotion: 'reduce',
  })
  let requests = 0
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.route('**/api/analyze', (r) => {
    requests++
    return r.fulfill({ status: 200, json: { available: false } })
  })
  const loc = (s) => p.locator(s)
  const nav = (i) => loc('.sidebar .sideNav button').nth(i).click()
  try {
    await p.goto(url + '?lang=ar#saudi')
    await loc('.summary').waitFor()
    assert.equal(await loc('.meter strong').innerText(), '63')
    assert.match(await loc('body').innerText(), /المستوى 3 · محدد/)
    for (const language of ['ar', 'en']) {
      const ar = language === 'ar'
      if (!ar) await loc('.appHeader .lang').click()
      const label = ar ? 'تحليل بالذكاء الاصطناعي' : 'AI Analysis'
      await p.getByText(label, { exact: true }).first().waitFor({ timeout: 4200 })
      assert.match(await loc('.summary').innerText(), /15%/)
      await nav(6)
      const paper = loc('.paper')
      const text = await paper.innerText()
      assert.ok(text.includes(label))
      assert.ok(
        text.includes(ar ? 'يشمل بيانات عرض تجريبية' : 'Contains fictional demonstration data'),
      )
      assert.match(text, /63\/100/)
      assert.ok(text.includes(ar ? 'المستوى 3 · محدد' : 'Level 3 · Defined'))
      assert.doesNotMatch(text, invalid)
      const tasks = await loc('.printTask').allInnerTexts()
      assert.equal(tasks.length, 5)
      assert.doesNotMatch(tasks.join(' '), /راجع آخر خمس حالات|Review the last five cases/)
      const ltr = await loc('.paper .ltrToken').allTextContents()
      for (const s of [
        '63/100',
        '25/25',
        '96%',
        '15%',
        '1–30',
        '31–60',
        '61–90',
        '0–39',
        '40–74',
        '75–100',
        'ISO 9001:2026',
      ])
        assert.ok(ltr.includes(s), s)
      if (ar) {
        assert.ok(ltr.includes('(4–10)') && ltr.includes('CMMI (1–5)'))
        assert.match(text, /تكرار إدخال بيانات المخزون يدوي/)
        assert.match(text, /تفاوت زمن معالجة شكاوى العملاء بين الفروع/)
      }
      assert.equal(
        await loc('.paper .reportFinding small .ltrToken')
          .first()
          .innerText()
          .then((x) => x.includes('.csv #')),
        true,
      )
      await p.emulateMedia({ media: 'print' })
      const bad = await loc('.paper .ltrToken').evaluateAll((tokens) =>
        tokens
          .filter(
            (e) =>
              getComputedStyle(e).unicodeBidi !== 'isolate' ||
              getComputedStyle(e).direction !== 'ltr' ||
              e.scrollWidth > e.clientWidth + 2,
          )
          .map((e) => e.innerText),
      )
      assert.deepEqual(bad, [])
      await p.evaluate(() => document.fonts.ready)
      const pdf = await p.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true })
      assert.ok(pdf.length > 40000)
      await p.emulateMedia({ media: 'screen' })
      await nav(0)
    }
    await p.reload()
    await loc('.summary').waitFor()
    await p.goto(url + '?lang=ar#tour')
    for (let i = 0; i < 6; i++) await loc('.tourControls .primary').click()
    assert.match(await loc('.scene').innerText(), /المستوى 3 · محدد/)
    await loc('.tourControls .primary').click()
    await loc('.summary').waitFor()
    assert.equal(requests, 0)
    console.log(
      'PASS built-in Arabic and English reports, tour, toggle, reload and PDF. Analysis requests',
      requests,
    )
    await loc('.radarNode').nth(1).click()
    await loc('dialog select').first().selectOption('1')
    await p.keyboard.press('Escape')
    assert.equal(await loc('.meter strong').innerText(), '62')
    await p.getByText('تحليل مبدئي', { exact: true }).first().waitFor({ timeout: 4500 })
    if (requests === 0)
      await Promise.all([
        p.waitForResponse((r) => r.url().endsWith('/api/analyze')),
        loc('.summary .noPrint button').click(),
      ])
    assert.equal(requests, 1)
    assert.deepEqual(errors, [])
    console.log('PASS edited ratings bypass the fixture and request fresh synthesis')
  } finally {
    await browser.close()
  }
})()
