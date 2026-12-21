import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { encode } from 'gpt-tokenizer/encoding/o200k_base'
import { route, schema } from '../server/groq.mjs'
import fx from './fixtures.cjs'
const {
  example,
  analyze,
  compact,
  translate,
  practice,
  industries,
  cacheKey,
  rollup,
  scoreFacts,
  sampleReport,
} = fx
const t = translate(false)
const a = example(),
  b = example(true)
for (let industry = 1; industry <= 8; industry++) {
  const variant = { ...b, profile: { ...b.profile, industry: industries[industry] } }
  for (const d of [1, 2, 5, 6, 7, 8, 10]) {
    const questions = Array.from({ length: 9 }, (_, i) => practice(d + '.' + i, variant))
    assert.ok(questions.filter((q, i) => q !== fx.departments[d].q[i] && i !== 8).length >= 3)
    for (const q of questions) assert.equal(q.split('|').length, 2)
  }
  for (let d = 0; d < 12; d++)
    for (let i = 0; i < 9; i++) {
      const id = d + '.' + i
      assert.ok(fx.clauseOf(id) >= 4 && fx.clauseOf(id) <= 10)
      if (industry !== 6)
        assert.doesNotMatch(
          practice(id, variant),
          /warehouse|deliver(y|ies)|dispatch|stock movements|fleet|reorder points/i,
        )
    }
}
const mixed = analyze(a)
const empty = analyze(b)
assert.equal(empty.score, 0)
assert.doesNotMatch(scoreFacts(empty, t), /leads/)
assert.match(scoreFacts(empty, t), /foundational/)
assert.ok(empty.rows.every((r) => !/director/i.test(r.owner)))
const ties = analyze({
  ...b,
  answers: Object.fromEntries(Object.keys(b.answers).map((id) => [id, 3])),
})
assert.match(scoreFacts(ties, t), /Tied/)
const payload = compact(a, mixed, t, false)
assert.equal(payload.mainChallenges, a.profile.challenge)
assert.equal(payload.weakestPractices.length, 6)
assert.ok(!JSON.stringify(payload).includes('.csv'))
const off = { ...a, frameworkLens: 'cmmi_only' }
assert.notEqual(cacheKey(off, false), cacheKey(a, false))
assert.notEqual(cacheKey(a, false), cacheKey(a, true))
assert.doesNotMatch(JSON.stringify(compact(off, mixed, t, false)), /isoClause/)
const counts = fx.clauses.map((_, i) => fx.mapping.flat().filter((v) => v === i + 4).length)
assert.equal(
  counts.reduce((x, y) => x + y),
  108,
)
console.log(
  'Clause counts 4 through 10',
  counts,
  'Sector differences',
  mixed.ids.filter((id) => practice(id, a) !== practice(id, b)).length,
  '/',
  mixed.ids.length,
)
assert.deepEqual(counts, [6, 6, 13, 25, 22, 27, 9])
const full = analyze(fx.demo(true))
for (const [index, c] of rollup(full).entries()) {
  const rated = full.rows.flatMap((r) => r.rated).filter((x) => fx.clauseOf(x.id) === index + 4)
  assert.equal(c.ratedCount, rated.length)
  assert.equal(
    c.score,
    Math.round(rated.reduce((sum, x) => sum + (x.rating - 1) * 25, 0) / rated.length),
  )
}
const base = mixed.ids.filter((id) => !id.endsWith('.8'))
assert.equal(base.filter((id) => practice(id, a) !== practice(id, b)).length, 15)
function check(node) {
  if (node.type === 'object') {
    assert.equal(node.additionalProperties, false)
    assert.deepEqual(node.required, Object.keys(node.properties))
    Object.values(node.properties).forEach(check)
  }
  if (node.items) check(node.items)
}
check(schema)
const original = global.fetch
const calls = []
async function call(body = payload, chat = false, key = 'fixture', origin = 'http://localhost') {
  let status, data
  await route(chat, key)(
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-mizan': chat ? 'ask' : 'analyze',
        host: 'localhost',
        origin,
      },
      body,
    },
    { writeHead: (n) => (status = n), end: (b) => (data = JSON.parse(b)) },
  )
  return { status, ...data }
}
try {
  assert.equal((await call(payload, false, '')).available, false)
  assert.equal((await call({})).status, 400)
  assert.equal((await call(payload, false, 'test', 'https://invalid.example')).status, 403)
  global.fetch = async (url, opt) => {
    assert.equal(url, 'https://api.groq.com/openai/v1/chat/completions')
    const body = JSON.parse(opt.body)
    calls.push(body)
    assert.equal(body.reasoning_format, 'hidden')
    assert.equal(body.reasoning_effort, 'low')
    assert.equal(body.temperature, 0.5)
    assert.ok(!('include_reasoning' in body))
    if (calls.length === 1) return { status: 429, ok: false }
    return {
      status: 200,
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: body.response_format
                ? JSON.stringify(sampleReport)
                : 'Review access records.',
            },
          },
        ],
      }),
    }
  }
  const sent = await call()
  assert.ok(sent.available)
  assert.equal(calls.length, 2)
  assert.equal(calls[0].model, 'openai/gpt-oss-120b')
  assert.equal(calls[1].model, 'openai/gpt-oss-20b')
  assert.equal(calls[0].max_completion_tokens, 2400)
  assert.equal(calls[0].response_format.json_schema.strict, true)
  const history = Array.from({ length: 4 }, (_, i) => ({
    role: i % 2 ? 'assistant' : 'user',
    content: 'Hi',
  }))
  assert.ok(
    (await call({ question: 'What matters?', history, assessment: payload }, true)).available,
  )
  assert.equal(calls[2].max_completion_tokens, 600)
  assert.equal(calls[2].messages.length, 7)
  assert.equal(calls[2].model, 'openai/gpt-oss-20b')
  assert.ok(encode(JSON.stringify(calls[2].messages)).length + 600 < 2000)
  console.log(
    'Local o200k estimates ONLY — payload',
    encode(JSON.stringify(payload)).length,
    'messages + schema',
    encode(JSON.stringify([calls[0].messages, schema])).length,
  )
  const forged = { ...sampleReport, executiveSummary: 'Maturity is 99/100.' }
  global.fetch = async () => ({
    ok: true,
    json: async () => ({ choices: [{ message: { content: JSON.stringify(forged) } }] }),
  })
  assert.equal((await call()).available, false)
  const arPayload = compact(a, mixed, translate(true), true)
  global.fetch = async () => ({
    ok: true,
    json: async () => ({ choices: [{ message: { content: 'راجع Clause \u0667.' } }] }),
  })
  const arabic = await call({ assessment: arPayload, history: [], question: 'كيف نبدأ؟' }, true)
  assert.equal(arabic.answer, 'راجع البند 7.')
  const sa = fx.demo(true)
  const saPayload = compact(sa, full, translate(true), true)
  const clauseText =
    'تستهدف الشركة 96٪ من الشحنات في الموعد. مستوى النضج الحالي هو المستوى 3. وحّد SOPs وفقًا للفقرة 8.'
  global.fetch = async () => ({
    ok: true,
    json: async () => ({ choices: [{ message: { content: clauseText } }] }),
  })
  const saChat = await call(
    { assessment: saPayload, history: [], question: 'ما هدف الشركة؟' },
    true,
  )
  assert.equal(
    saChat.answer,
    'تستهدف الشركة 96٪ من الشحنات في الموعد. مستوى النضج الحالي هو المستوى 3. وحّد إجراءات العمل الموحدة وفقًا للبند 8.',
  )
  global.fetch = async () => ({ ok: false, status: 429 })
  assert.equal((await call()).available, false)
  global.fetch = async () => {
    throw Error('timeout')
  }
  assert.equal((await call()).available, false)
  global.fetch = async () => ({
    ok: true,
    json: async () => ({ choices: [{ message: { content: '{}' } }] }),
  })
  assert.equal((await call()).available, false)
  assert.ok(!readFileSync('dist/index.html', 'utf8').includes('GROQ_API_KEY'))
  console.log(
    'PASS industry, math, no-key, 429 failover, network failure, schema, chat and isolation',
  )
} finally {
  global.fetch = original
}
