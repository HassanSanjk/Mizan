import { build } from 'esbuild'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import consult from './api/consult.mjs'
const source = await build({
  stdin: {
    contents:
      "export * from './src/engine';export * from './src/catalog';export {advise} from './src/consultant'",
    resolveDir: process.cwd(),
  },
  platform: 'node',
  format: 'cjs',
  bundle: true,
  write: false,
  jsx: 'automatic',
  loader: { '.csv': 'text' },
})
import { createRequire } from 'node:module'
const module = { exports: {} }
new Function('module', 'require', source.outputFiles[0].text)(module, createRequire(import.meta.url))
const {
  blank,
  analyze,
  demo,
  trace,
  questions,
  extract,
  band,
  translate,
  advise,
  prompts,
  practice,
  industries,
} = module.exports
const a = blank(),
  sample = demo()
assert.equal(questions(a).length, 18)
assert.equal(analyze(a).score, null)
assert.equal(analyze(a).confidence, null)
for (let rating = 1; rating <= 5; rating++) {
  a.answers = { '0.0': rating, 0.1: 0 }
  const s = analyze(a)
  assert.equal(s.score, (rating - 1) * 25)
  assert.equal(s.coverage, 6)
  assert.equal(s.completed, 2)
  assert.equal(band(s.score), rating)
}
a.answers = { '0.0': 5, 0.1: 3, '1.0': 1 }
assert.equal(analyze(a).score, 37.5)
assert.equal(band(37.5), 3)
a.scope = [0]
assert.equal(analyze(a).score, 75)
a.mode = 1
assert.equal(questions(a).length, 8)
a.answers['0.0'] = 1
assert.equal(questions(a).length, 9)
a.answers['0.8'] = 5
a.answers['0.0'] = 5
assert.equal(analyze(a).score, 75)
assert.notEqual(
  practice('5.0', a),
  practice('5.0', { ...a, profile: { ...a.profile, industry: industries[1] } }),
)
const base = analyze(sample)
assert.equal(base.rated, 101)
assert.equal(base.coverage, 100)
assert.equal(base.backed, 9)
assert.equal(base.confidence, 9)
assert.equal(Math.round(base.score), 63)
assert.equal(base.gaps[0].d, 1)
assert.equal(base.gaps[0].risk, 25)
assert.equal(base.gaps[0].priority, 100)
const e = trace(sample, '1.0')[0]
assert.equal(e.conflict, true)
assert.equal(e.value, Math.round((80 / 185) * 100))
assert.equal(e.line, 5)
assert.equal(e.excerpt, readFileSync('samples/HR-monthly-report.csv', 'utf8').split(/\r?\n/)[e.line - 1])
assert.equal(
  extract('data.txt', 'Performance review completion: 92%\nUnknown,10\nForecast error,101%').observations
    .length,
  1,
)
sample.files[0].use = false
assert.equal(analyze(sample).score, base.score)
assert.equal(analyze(sample).rows[1].conflict, false)
sample.files[0].use = true
sample.answers['1.0'] = 2
assert.ok(analyze(sample).score < base.score)
assert.equal(analyze(sample).rows[1].conflict, false)
assert.equal(analyze(sample).backed, 10)
assert.equal(analyze(demo()).score, base.score)
for (const ar of [true, false]) {
  const t = translate(ar)
  for (const msg of [
    'What are the biggest risks?',
    'Why is our HR score low?',
    'Where could we introduce AI automation?',
    'What additional information do you need?',
    'Create a 90-day plan.',
  ]) {
    const answer = advise(msg, demo(), base, t)
    assert.ok(answer.includes('Al Noor'))
    assert.ok(!answer.includes('undefined'))
    assert.ok(!answer.includes('|'))
  }
}
console.log('Scoring, missing data, conditional scope, evidence, priority and simulated advice passed')
const old = process.env.OPENAI_API_KEY
const realFetch = global.fetch
function call(method, body, origin = 'http://localhost') {
  let status, payload
  const res = {
    writeHead(s) {
      status = s
    },
    end(data) {
      payload = JSON.parse(data)
    },
  }
  return consult(
    {
      method,
      body,
      headers: { origin, host: 'localhost', 'content-type': 'application/json', 'x-mizan': 'consult' },
    },
    res,
  ).then(() => [status, payload])
}
try {
  delete process.env.OPENAI_API_KEY
  assert.deepEqual(await call('GET'), [200, { available: false }])
  process.env.OPENAI_API_KEY = 'test-placeholder-only'
  assert.deepEqual(await call('GET'), [200, { available: true }])
  assert.equal((await call('POST', {}))[0], 400)
  assert.equal((await call('POST', {}, 'https://invalid.example'))[0], 403)
  global.fetch = async (url, options) => {
    assert.equal(url, 'https://api.openai.com/v1/responses')
    assert.equal(JSON.parse(options.body).store, false)
    assert.equal(options.headers.Authorization, 'Bearer test-placeholder-only')
    return {
      ok: true,
      json: async () => ({
        status: 'completed',
        output: [{ type: 'message', content: [{ type: 'output_text', text: 'Verified response path' }] }],
      }),
    }
  }
  const body = { question: 'Which risk?', context: 'Fictional sample', language: 'English' }
  assert.deepEqual(await call('POST', body), [200, { answer: 'Verified response path' }])
  global.fetch = async () => ({ ok: false })
  assert.equal((await call('POST', body))[0], 502)
  assert.ok(!readFileSync('dist/index.html', 'utf8').includes('OPENAI_API_KEY'))
  console.log('Server input, no-key, mock success, upstream failure and client isolation passed')
} finally {
  global.fetch = realFetch
  if (old === undefined) delete process.env.OPENAI_API_KEY
  else process.env.OPENAI_API_KEY = old
}
