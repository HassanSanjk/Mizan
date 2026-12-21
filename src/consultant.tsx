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
  'Create a 90-day transformation plan.|أنشئ خطة تحول خلال 90 يومًا.',
  'Where could we introduce AI automation?|أين يمكننا تطبيق الأتمتة بالذكاء الاصطناعي؟',
  'What information is missing?|ما المعلومات الناقصة؟',
]
export function advise(message: string, a: Assessment, s: Results, t: Translate) {
  const m = message.toLowerCase(),
    first = s.gaps[0]
  const topics = commitments(a, s, t)
  if (/challenge|objective|تحدي|أهداف/i.test(m))
    return topics.map((n) => n.challenge + ' — ' + n.immediateAction).join('\n') || summary(a, s, t)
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
  if (/90|90|roadmap|خطة|تحول/.test(m) && first)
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
          'Not Assessed. Include this department and rate its practices first.|لم يُقيّم. أضف الإدارة وقيّم ممارساته أولًا.',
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
      r.rated.map((i) => i.rating).join(t(', |، ')) +
      '.\n' +
      finding(r, t) +
      '\n' +
      facts.join('\n') +
      '\n\n' +
      t('Suggested next step|الخطوة المقترحة') +
      ' — ' +
      (a.owners?.[r.d] || t(r.owner)) +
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
            (a.owners?.[r.d] || t(r.owner)) +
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
        t(
          'No practices rated 4 or 5 with no conflict yet.|لا توجد ممارسات بتقييم 4 أو 5 دون تعارض بعد.',
        ))
    )
  return (
    summary(a, s, t) +
    '\n\n' +
    t(
      'I can explain a department, rank risks, list missing information or outline a 90-day plan.|يمكنني شرح نتيجة أي إدارة، وترتيب المخاطر، وتحديد البيانات الناقصة، واقتراح خطة عمل لمدة 90 يومًا.',
    )
  )
}
import { compact, commitments } from './analysis'
import { online } from './synthesis'
export function Consultant({ a, s }: { a: Assessment; s: Results }) {
  const { ar, t } = useLang()
  const [chat, setChat] = useState<{ user: string; answer: string; mode: string }[]>([])
  const [input, setInput] = useState(''),
    [waiting, setWaiting] = useState(false),
    [cool, setCool] = useState(false)
  const bottom = useRef<HTMLDivElement>(null)
  const next = useRef(0)
  useEffect(() => {
    if (chat.length || waiting) bottom.current?.scrollIntoView({ block: 'nearest' })
  }, [chat, waiting])
  async function send(q: string) {
    if (!q.trim() || waiting || Date.now() < next.current) return
    next.current = Date.now() + 3000
    setCool(true)
    setTimeout(() => setCool(false), 3000)
    setWaiting(true)
    setInput('')
    let answer = '',
      mode = t('Rule-based Fallback|تحليل مبدئي')
    if (online()) {
      try {
        const history = chat
          .flatMap((x) => [
            { role: 'user', content: x.user.slice(0, 1200) },
            { role: 'assistant', content: x.answer.slice(0, 1200) },
          ])
          .slice(-4)
        const result = await fetch('/api/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-mizan': 'ask' },
          body: JSON.stringify({ question: q, history, assessment: compact(a, s, t, ar) }),
          signal: AbortSignal.timeout(17000),
        })
        if (result.ok) {
          const body = await result.json()
          if (body.available && typeof body.answer === 'string' && body.answer.trim()) {
            answer = body.answer
            mode = t('AI Analysis|تحليل بالذكاء الاصطناعي')
          }
        }
      } catch {}
    }
    if (!answer) answer = advise(q, a, s, t)
    setChat((old) => [...old, { user: q, answer, mode }])
    setWaiting(false)
  }
  return (
    <section className="card consultant">
      <div className="inline">
        <span className="tile">
          <Icon name="Sparkles" />
        </span>
        <h2>{t('Ask Mizan|اسأل ميزان')}</h2>
      </div>
      <p className="muted">
        {t(
          'When enabled, Groq receives your question, recent messages and assessment summary. A local analysis is used if unavailable. Avoid sensitive information.|عند تفعيل Groq يُرسل سؤالك وآخر الرسائل وملخص التقييم، ويُستخدم تحليل مبدئي عند تعذر الاتصال. تجنّب إدخال بيانات حساسة.',
        )}
      </p>
      {cool && !waiting && (
        <small role="status">
          {t('Allow 3 seconds between questions.|انتظر 3 ثوانٍ بين الأسئلة.')}
        </small>
      )}
      <div className="suggestions">
        {prompts.map((p) => (
          <button
            className="btn compact"
            disabled={waiting || cool}
            key={p}
            onClick={() => send(t(p))}
          >
            {t(p)}
          </button>
        ))}
      </div>
      <div role="log" aria-live="polite">
        {chat.map(({ user, answer, mode }, i) => (
          <div className="exchange" key={i}>
            <p dir="auto">{user}</p>
            <b className="accent small">
              {t('Mizan|ميزان')} · {mode}
            </b>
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
        <button
          className="btn primary"
          disabled={waiting || cool}
          aria-label={t('Send question|إرسال السؤال')}
        >
          <Icon name="Send" className="dir" />
        </button>
      </form>
    </section>
  )
}
