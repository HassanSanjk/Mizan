// Manual release step only. Use node --env-file=.env.local tests/bake-demo.mjs ar en.
// Import the actual server handler so schema validation, model choice and safety checks are identical.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import handler from '../api/analyze.mjs'
import fx from './fixtures.cjs'
const target = 'src/data/demo-synthesis.json'
const outputs = existsSync(target) ? JSON.parse(readFileSync(target, 'utf8')) : {}
for (const language of process.argv.slice(2)) {
  assert.ok(['ar', 'en'].includes(language))
  const ar = language === 'ar'
  const base = fx.demo(true)
  const a = { ...fx.localized(base, ar), files: fx.sampleFiles(base, ar) }
  const context = fx.compact(a, fx.analyze(a), fx.translate(ar), ar)
  assert.equal(context.scores.overall, 63)
  assert.equal(context.scores.maturityLevel, 3)
  const body = JSON.stringify(context)
  let result
  const headers = { 'content-type': 'application/json', 'x-mizan': 'analyze' }
  if (process.env.MIZAN_USE_PRODUCTION === '1') {
    // The hosted function validates the same synthetic input without transferring local credentials.
    const response = await fetch('https://mizan-ai-eight.vercel.app/api/analyze', {
      method: 'POST',
      headers,
      body,
    })
    assert.equal(response.status, 200)
    result = await response.json()
  } else
    await handler(
      { method: 'POST', headers, body },
      {
        writeHead(status) {
          assert.equal(status, 200)
        },
        end(raw) {
          result = JSON.parse(raw)
        },
      },
    )
  assert.ok(result.available, 'No validated live synthesis. Keeping existing fixture.')
  assert.equal(result.model, 'openai/gpt-oss-120b')
  assert.ok(result.usage.input > 0 && result.usage.output > 0)
  assert.ok(result.report.challengeTraceability.length >= 4)
  assert.doesNotMatch(JSON.stringify(result.report), /[\u0660-\u0669\u06f0-\u06f9]/)
  outputs[language] = {
    key: fx.cacheKey(a, ar),
    model: result.model,
    usage: result.usage,
    score: 63,
    maturityLevel: 3,
    report: result.report,
  }
  writeFileSync(target, JSON.stringify(outputs, null, 2) + '\n')
  console.log(
    language,
    result.model,
    result.usage,
    result.report.executiveSummary,
    result.report.challengeTraceability.map((x) => x.challenge),
  )
}
