// Opt-in browser test against an explicitly supplied Mizan deployment using synthetic inputs.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fx from './fixtures.cjs'
const origin = new URL(process.argv[2])
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
})
const errors = []
try {
  for (const test of process.argv.slice(3)) {
    const p = await browser.newPage({ reducedMotion: 'reduce' })
    p.setDefaultTimeout(28000)
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('response', (r) => {
      if (r.url().includes('/api/')) console.log(r.url(), r.status())
    })
    const ar = test === 'ar'
    const clinic = test === 'clinic'
    const a = fx.example(clinic)
    await p.addInitScript((x) => localStorage.setItem('mizan1.draft', JSON.stringify(x)), a)
    let requests = 0
    p.on('request', (r) => {
      if (r.url().endsWith('/api/analyze')) requests++
    })
    const wait = p.waitForResponse((r) => r.url().endsWith('/api/analyze'))
    await p.goto(new URL('/?lang=' + (ar ? 'ar' : 'en') + '#assessment', origin).href)
    const { available, report, usage, model } = await (await wait).json()
    console.log(test, { available, model, usage })
    await p.locator('.summary').waitFor()
    if (available)
      await p
        .getByText(ar ? 'تحليل بالذكاء الاصطناعي' : 'AI Analysis', { exact: true })
        .first()
        .waitFor()
    const text = await p.locator('body').innerText()
    assert.equal(
      await p.locator('.meter strong').innerText(),
      String(Math.round(fx.analyze(a).score)),
    )
    assert.doesNotMatch(text, /Simulated AI|[\u0660-\u0669\u06f0-\u06f9]/)
    if (clinic) {
      assert.doesNotMatch(await p.locator('.summary').innerText(), /leads|leader/i)
      assert.doesNotMatch(JSON.stringify(report || {}), /HR director|finance director/i)
      assert.match(text, /patient records/i)
    } else if (!ar) {
      assert.match(text, /driver turnover/i)
      assert.match(text, /security policy/i)
    }
    if (available) {
      console.log(
        report.executiveSummary,
        report.challengeTraceability.map((x) => x.challenge),
      )
      await p.reload()
      await p
        .getByText(ar ? 'تحليل بالذكاء الاصطناعي' : 'AI Analysis', { exact: true })
        .first()
        .waitFor()
      assert.equal(requests, 1)
    } else errors.push(test + ' used rule-based fallback')
    if (ar) {
      await p.locator('.sidebar .sideNav button').nth(7).click()
      const chat = p.waitForResponse((r) => r.url().endsWith('/api/ask'))
      await p.locator('.chatInput input').fill('ما أول إجراء لتحسين الوضع؟')
      await p.locator('.chatInput button').click()
      const reply = await (await chat).json()
      console.log('Arabic chat', reply.available, reply.usage)
      await p.locator('.exchange').waitFor()
      assert.doesNotMatch(await p.locator('.exchange').innerText(), /[\u0660-\u0669\u06f0-\u06f9]/)
      if (!reply.available) errors.push('chat fallback')
    }
    await p.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
