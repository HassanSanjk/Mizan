// Opt-in integration test. Only synthetic data is submitted.
import assert from 'node:assert/strict'
import fx from './fixtures.cjs'
const url = new URL('/api/analyze', process.argv[2] || 'http://127.0.0.1:4173/')
const status = await (await fetch(url)).json()
if (!status.available) {
  console.log('SKIP live Groq. No server credential configured, no token usage measured.')
  process.exit(0)
}
const a = fx.example()
const payload = fx.compact(a, fx.analyze(a), fx.translate(false), false)
const response = await fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'x-mizan': 'analyze' },
  body: JSON.stringify(payload),
})
const { available, report, usage, model } = await response.json()
assert.ok(available, 'Live report unavailable or failed validation')
const { input, output } = usage
console.log({ model, input, output, total: input + output })
assert.ok(input > 0 && output > 0 && input + output < 4000)
const content = JSON.stringify(report)
assert.match(content, /driver turnover/i)
assert.match(content, /security policy/i)
console.log('PASS live NileFlow Logistics synthesis and usage')
