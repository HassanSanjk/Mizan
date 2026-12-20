import { useEffect, useRef, useState } from 'react'
import {
  type Assessment,
  type Results,
  finding,
  milestone,
  recommendation,
  summary,
  val,
  phases,
} from './engine'
import { type Translate, departments } from './catalog'
import { Icon, useLang } from './ui'

export const prompts = [
  'What are the biggest risks?|ما أبرز المخاطر؟',
  'Why is our HR score low?|لماذا تقييم الموارد البشرية منخفض؟',
  'What should we address first?|ما الذي يجب معالجته أولًا؟',
  'How can we improve operational efficiency?|كيف نحسن كفاءة العمليات؟',
  'Create a 90-day transformation plan.|أنشئ خطة تحول خلال ٩٠ يومًا.',
  'Where could we introduce AI automation?|أين يمكننا تطبيق الأتمتة بالذكاء الاصطناعي؟',
  'What information is missing?|ما المعلومات الناقصة؟',
]
export function advise(message: string, a: Assessment, s: Results, t: Translate) {
  const m = message.toLowerCase(),
    first = s.gaps[0]
  if (!s.rated) return summary(a, s, t)
  const intro = a.profile.name + ' · ' + val(s.score) + '/100\n'
  if (/missing|more info|additional|evidence|ناقص|معلومات|أدلة/.test(m)) {
    const missing = s.rows
      .flatMap((r) => r.items.filter((x) => !x.rating || !x.support))
      .sort((a, b) => a.rating - b.rating)
      .slice(0, 3)
    return (
      intro +
      t(
        `${s.rated} of ${s.ids.length} practices have ratings. Records support ${s.backed}. |تم تقييم ${s.rated} من ${s.ids.length} ممارسة. تدعم السجلات ${s.backed} منها. `,
      ) +
      (missing.length
        ? t(
            'Ask for a dated record or a rating for each of these practices.|اطلب سجلًا مؤرخًا أو تقييمًا للممارسات التالية.',
          ) +
          '\n' +
          missing.map((i) => '• ' + t(i.question)).join('\n')
        : t('Recheck these records at the next review.|راجع السجلات في الاجتماع القادم.'))
    )
  }
  if (/90|٩٠|roadmap|خطة|تحول/.test(m) && first)
    return (
      intro +
      t(first.owner) +
      ' · ' +
      finding(first, t) +
      '\n\n' +
      phases.map((p, k) => t(p) + ' — ' + milestone(first, k, t)).join('\n\n')
    )
  const d = [
    /strategy|leadership|قيادة|استراتيجي/,
    /\bhr\b|human resources|turnover|performance review|موارد|موظف|الأداء/,
    /financ|account|مال[ي]|محاسب/,
    /sales|forecast|مبيعات|توقع/,
    /market|تسويق/,
    /operati|inventory|efficien|عمليات|مخزون|كفاءة/,
    /technology|\bit\b|digital|تقنية|رقمي/,
    /govern|compliance|حوكمة|امتثال/,
    /customer|complaint|عميل|شكاو/,
    /procurement|supplier|مشتريات|مورد/,
    /quality|جودة/,
    /\bai\b|innovat|automat|ذكاء|أتمتة|ابتكار/,
  ].findIndex((re) => re.test(m))
  if (d >= 0) {
    const r = s.rows.find((x) => x.d === d)
    if (!r?.weakest)
      return (
        intro +
        t(departments[d].name) +
        ' — ' +
        t(
          'Not Assessed. Include this department and rate its practices first.|لم يُقيّم. أضف القسم وقيّم ممارساته أولًا.',
        )
      )
    const facts = r.items
      .flatMap((x) => x.evidence)
      .map((e) => t(e.label) + ' ' + e.value + '% (' + e.file + ' #' + e.line + ')')
    return (
      intro +
      t(r.name) +
      ' · ' +
      val(r.score) +
      '/100\n' +
      t('The score averages the following ratings.|تعتمد الدرجة على متوسط التقييمات التالية.') +
      ' ' +
      r.rated.map((i) => i.rating).join(', ') +
      '.\n' +
      finding(r, t) +
      '\n' +
      facts.join('\n') +
      '\n\n' +
      t('Suggested next step|الخطوة المقترحة') +
      ' — ' +
      t(r.owner) +
      ' · ' +
      recommendation(r, t) +
      ' ' +
      t(r.outcome)
    )
  }
  if (/risk|first|priorit|problem|weak|مخاطر|مشكل|أول|ضعف/.test(m) && first)
    return (
      intro +
      s.gaps
        .slice(0, 3)
        .map(
          (r, i) =>
            i +
            1 +
            '. ' +
            t(r.short) +
            ' · ' +
            r.risk +
            '/25 — ' +
            finding(r, t) +
            '\n' +
            t(r.owner) +
            ' · ' +
            recommendation(r, t),
        )
        .join('\n\n')
    )
  if (/strength|strong|قوة/.test(m))
    return (
      intro +
      (s.strengths
        .slice(0, 5)
        .map((x) => t(x.item.question) + ' · ' + x.item.rating + '/5')
        .join('\n') ||
        t('No practices rated 4 or 5 with no conflict yet.|لا توجد ممارسات بتقييم ٤ أو ٥ دون تعارض بعد.'))
    )
  return (
    summary(a, s, t) +
    '\n\n' +
    t(
      'In simulation I can explain a department, rank risks, list missing information or outline a 90-day plan.|في وضع المحاكاة يمكنني شرح قسم أو ترتيب المخاطر أو عرض المعلومات الناقصة أو اقتراح خطة ٩٠ يومًا.',
    )
  )
}
export async function askServer(
  question: string,
  a: Assessment,
  s: Results,
  t: Translate,
  ar: boolean,
  previous = '',
) {
  const context = JSON.stringify({
    company: a.profile.name,
    industry: t(a.profile.industry),
    employees: a.profile.employees,
    objective: a.profile.objective,
    challenge: a.profile.challenge,
    score: s.score === null ? null : val(s.score),
    coverage: s.coverage,
    confidence: s.confidence,
    fictional: a.demo || a.files.some((f) => f.sample && f.use),
    departments: s.rows.map((r) => ({
      department: t(r.name),
      score: r.score === null ? null : val(r.score),
      risk: r.risk,
      priority: r.priority,
      owner: t(r.owner),
      finding: finding(r, t),
      proposed: recommendation(r, t),
      ratings: r.items.map((x) => x.rating || null),
      metrics: r.items.flatMap((i) =>
        i.evidence.map((e) => [
          t(e.label),
          e.value + '%',
          e.conflict ? 'conflict' : e.support ? 'supports' : 'inconclusive',
        ]),
      ),
    })),
  })
  const res = await fetch('/api/consult', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-mizan': 'consult' },
    body: JSON.stringify({
      question,
      context,
      language: ar ? 'Arabic' : 'English',
      previous: previous.slice(-3000),
    }),
    signal: AbortSignal.timeout(26000),
  })
  if (!res.ok) throw Error()
  const json = await res.json()
  if (!json.answer) throw Error()
  return String(json.answer)
}
export function Consultant({ a, s, live }: { a: Assessment; s: Results; live: boolean }) {
  const { t, ar } = useLang()
  const [chat, setChat] = useState<{ user: string; answer: string; mode: string }[]>([]),
    [input, setInput] = useState(''),
    [waiting, setWaiting] = useState(false)
  const bottom = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (chat.length || waiting) bottom.current?.scrollIntoView({ block: 'nearest' })
  }, [chat, waiting])
  async function send(q: string) {
    if (waiting || !q.trim()) return
    setInput('')
    setWaiting(true)
    let answer = '',
      mode = t('Simulated|محاكاة')
    if (live) {
      try {
        answer = await askServer(
          q,
          a,
          s,
          t,
          ar,
          chat
            .slice(-2)
            .map((x) => x.user + '\n' + x.answer)
            .join('\n'),
        )
        mode = 'OpenAI'
      } catch {
        mode = t('Server unavailable · Simulated reply|الخادم غير متاح · رد محاكاة')
      }
    }
    if (!answer) answer = advise(q, a, s, t)
    setChat([...chat, { user: q, answer, mode }])
    setWaiting(false)
  }
  return (
    <section className="card consultant">
      <div className="inline">
        <span className="tile">
          <Icon name="Sparkles" size={23} />
        </span>
        <h2>{t('Ask Mizan|اسأل ميزان')}</h2>
      </div>
      <p className="muted">
        {live
          ? t(
              'Sending shares your question, recent chat, company context and assessment metrics with OpenAI. Do not include sensitive data.|عند الإرسال تتم مشاركة سؤالك والمحادثة الحديثة وبيانات المؤسسة ومؤشرات التقييم مع OpenAI. تجنّب المعلومات الحساسة.',
            )
          : t(
              'Simulated consultant · Answers use this assessment and a fixed set of advisory rules.|مستشار محاكى · تعتمد الإجابات على هذا التقييم وقواعد استشارية ثابتة.',
            )}
      </p>
      <div className="suggestions">
        {prompts.map((p) => (
          <button className="btn compact" disabled={waiting} key={p} onClick={() => send(t(p))}>
            {t(p)}
          </button>
        ))}
      </div>
      <div role="log" aria-live="polite">
        {chat.map(({ user, answer, mode }, i) => (
          <div className="exchange" key={i}>
            <p dir="auto">{user}</p>
            <b className="accent small">Mizan · {mode}</b>
            <div dir="auto">{answer}</div>
          </div>
        ))}
      </div>
      <div ref={bottom} role="status">
        {waiting ? t('Reviewing your assessment…|جارٍ مراجعة التقييم…') : ''}
      </div>
      <form
        className="chatInput"
        onSubmit={(e) => {
          e.preventDefault()
          send(input)
        }}
      >
        <input
          dir="auto"
          aria-label={t('Question for Mizan|سؤال لميزان')}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={1000}
          placeholder={t('Ask about a score or priority…|اسأل عن درجة أو أولوية…')}
        />
        <button className="btn primary" disabled={waiting} aria-label={t('Send question|إرسال السؤال')}>
          <Icon name="Send" className="dir" />
        </button>
      </form>
    </section>
  )
}
