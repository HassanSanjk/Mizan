import { Inline, Ltr } from './bidi'
import { cleanPercents, listHeading, percent, summaryCopy } from './format'
import samples from './data/demo-synthesis.json'
import { useState, useEffect, useRef } from 'react'
import { type Assessment, type Results, scoreFacts, summary } from './engine'
import { useLang } from './ui'
import { cacheKey, compact, commitments, localized, type Report } from './analysis'
import { Clause, Scale } from './standards'
import { effort } from './catalog'

export const online = () =>
  typeof document !== 'undefined' &&
  !document.querySelector('meta[name="mizan-static"]') &&
  /^https?:$/.test(location.protocol)
function valid(value: any): value is Report {
  const strings = (arr: unknown) => Array.isArray(arr) && arr.every((v) => typeof v === 'string')
  return (
    !!value &&
    typeof value.executiveSummary === 'string' &&
    Array.isArray(value.challengeTraceability) &&
    value.challengeTraceability.every(
      (r: any) =>
        r &&
        strings([r.challenge, r.diagnosticLink, r.immediateAction]) &&
        strings(r.affectedDepartments),
    ) &&
    Array.isArray(value.priorityFindings) &&
    value.priorityFindings.every(
      (r: any) => r && strings([r.department, r.practice, r.riskNote, r.businessImpact]),
    ) &&
    Array.isArray(value.roadmap) &&
    value.roadmap.every(
      (r: any) =>
        r &&
        strings([r.department, r.ownerRole, r.effort, r.days1to30, r.days31to60, r.days61to90]),
    ) &&
    value.swot &&
    ['strengths', 'weaknesses', 'opportunities', 'threats'].every((k) => strings(value.swot[k]))
  )
}
const memory = new Map<string, Report>(),
  pending = new Map<string, Promise<Report | null>>()
function cached(key: string) {
  try {
    const value = memory.get(key) ?? JSON.parse(localStorage.getItem(key) || 'null')
    if (valid(value)) return value
  } catch {}
  return null
}
function request(key: string, body: ReturnType<typeof compact>) {
  const active = pending.get(key)
  if (active) return active
  const work = fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-mizan': 'analyze' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(17500),
  })
    .then(async (response) => {
      if (!response.ok) return null
      const result = await response.json()
      if (!result.available || !valid(result.report)) return null
      memory.set(key, result.report)
      try {
        localStorage.setItem(key, JSON.stringify(result.report))
      } catch {}
      return result.report as Report
    })
    .catch(() => null)
    .finally(() => pending.delete(key))
  pending.set(key, work)
  return work
}
export function useReport(a: Assessment, s: Results, tour: boolean) {
  const { ar, t } = useLang(),
    key = cacheKey(a, ar)
  const [state, set] = useState({ key: '', busy: false, failed: false })
  const first = useRef(key)
  // Match all report inputs, including active evidence, scope, lens and language.
  // A saved client response must never override the verified, unchanged example.
  const fixture = samples[ar ? 'ar' : 'en']
  const baked = !!(a.demo && a.saudi && key === fixture.key && valid(fixture.report))
  const live: Report | null = baked ? (fixture.report as Report) : cached(key)
  const busy = state.key === key && state.busy
  const failed = state.key === key && state.failed
  const eligible = online() && !!s.rated && !live
  const latest = useRef(key)
  latest.current = key
  async function generate() {
    if (!eligible || busy) return
    set({ key, busy: true, failed: false })
    let result = null
    try {
      result = await request(key, compact(a, s, t, ar))
    } catch {}
    if (latest.current === key) set({ key, busy: false, failed: !result })
  }
  useEffect(() => {
    if (tour || !eligible) return
    let tried = false
    try {
      tried = sessionStorage.getItem(key) === 'attempted'
    } catch {}
    if (pending.has(key) || (!tried && first.current === key)) {
      try {
        sessionStorage.setItem(key, 'attempted')
      } catch {}
      void generate()
    } else set({ key, busy: false, failed: false })
  }, [key, tour])
  const notes = commitments(localized(a, ar), s, t)
  const topics = notes.map((r) => r.challenge).join(t('; |، '))
  const reviews = baked
    ? s.rows
        .find((r) => r.d === 1)
        ?.rated.flatMap((i) => i.evidence)
        .find((e) => e.metric === 0)
    : undefined
  const reviewFact = reviews
    ? t(
        ' The HR register shows appraisal completion of | ويبيّن سجل الموارد البشرية أن نسبة إنجاز تقييمات الأداء بلغت ',
      ) +
      percent(reviews.value) +
      '.'
    : ''
  const summaryText = live
    ? scoreFacts(s, t) + reviewFact + ' ' + live.executiveSummary
    : summary(a, s, t) +
      (topics ? ' ' + t('Management priorities — |أولويات الإدارة — ') + topics : '')
  const text = summaryCopy(summaryText)
  const source = live
    ? t('AI Analysis|تحليل بالذكاء الاصطناعي')
    : t('Rule-based Fallback|تحليل مبدئي')
  const controls = eligible ? (
    <div className="noPrint small muted" role="status">
      <button className="link" disabled={busy} onClick={generate}>
        {t(
          busy
            ? 'Analyzing…|جارٍ التحليل…'
            : failed
              ? 'Retry AI analysis|إعادة محاولة التحليل'
              : 'Generate AI analysis|إنشاء تحليل بالذكاء الاصطناعي',
        )}
      </button>{' '}
      ·{' '}
      {t(
        failed
          ? 'AI unavailable. Your assessment is still available.|التحليل الآلي غير متاح الآن. يمكنك متابعة استخدام التقييم.'
          : 'Uses Groq with company details, priorities and metrics. Files stay on this device.|يستخدم التحليل بيانات المنشأة والأولويات والمؤشرات عبر Groq. تبقى الملفات على جهازك.',
      )}
    </div>
  ) : null
  return { live, text, source, controls, notes, baked }
}
export function Narrative({
  analysis,
  a,
  s,
}: {
  analysis: ReturnType<typeof useReport>
  a: Assessment
  s: Results
}) {
  const { ar, t } = useLang(),
    { live, notes, baked } = analysis
  // Keep the user's exact same-language commitments visible if the model merges issues.
  const normalized = (s: string) =>
    cleanPercents(listHeading(s, 1))
      .toLowerCase()
      .replace(/[‐‑]/g, '-')
      .replace(/[.,،؛؟]+$/, '')
      .trim()
  const covered = live?.challengeTraceability.map((x) => normalized(x.challenge)) ?? []
  const uncovered = notes.filter(
    (n) =>
      ar === /[\u0621-\u064A]/.test(n.challenge) &&
      !covered.some((s) => s.includes(normalized(n.challenge))),
  )
  const topics = live ? [...live.challengeTraceability, ...(baked ? [] : uncovered)] : notes
  const row = (name: string) => s.rows.find((r) => t(r.short) === name)
  const labels = [
    'Strengths|نقاط القوة',
    'Weaknesses|نقاط الضعف',
    'Opportunities|الفرص',
    'Threats|المخاطر',
  ]
  return (
    <section className="advice">
      <h2>{t('Priorities and supporting findings|ربط التحديات والأهداف بالنتائج')}</h2>
      {topics.map((item, i) => (
        <article key={i}>
          <strong dir="auto">
            <Inline>{listHeading(item.challenge, i)}</Inline>
          </strong>
          <p className="accent small">{item.affectedDepartments.join(t(', |، '))}</p>
          <p>
            <Inline>{item.diagnosticLink}</Inline>
          </p>
          <p>
            <Inline>{item.immediateAction}</Inline>
          </p>
        </article>
      ))}
      {live && (
        <>
          <h3>{t('Priority findings|النتائج ذات الأولوية')}</h3>
          {live.priorityFindings.map((v, i) => {
            const r = row(v.department),
              item = r?.items.find((x) => t(x.question).replace(/[‐‑]/g, '-') === v.practice)
            return (
              <article key={i}>
                <strong>
                  {v.department} · <Inline>{v.practice}</Inline>
                </strong>{' '}
                {item && <Clause id={item.id} a={a} />}
                <p>
                  <Inline>{v.riskNote}</Inline>
                </p>
                <p>
                  <Inline>{v.businessImpact}</Inline>
                </p>
              </article>
            )
          })}
          <h3>{t('Recommended initiatives|المبادرات المقترحة')}</h3>
          {live.roadmap.map((v, i) => {
            const r = row(v.department)
            return (
              <article key={i}>
                <strong>
                  {v.department} · {v.ownerRole}
                </strong>{' '}
                · {t(effort[['', 'Low', 'Medium', 'High'].indexOf(v.effort)])}
                {r?.weakest && (
                  <>
                    <Scale score={r.score} />
                    <Clause id={r.weakest.id} a={a} />
                  </>
                )}
                {[v.days1to30, v.days31to60, v.days61to90].map((phase, k) => (
                  <p key={k}>
                    <Ltr>
                      {k * 30 + 1}–{k * 30 + 30}
                    </Ltr>{' '}
                    · <Inline>{phase}</Inline>
                  </p>
                ))}
              </article>
            )
          })}
          <div className="reportSwot">
            {(['strengths', 'weaknesses', 'opportunities', 'threats'] as const).map((k, i) => (
              <article key={k}>
                <h3>{t(labels[i])}</h3>
                {live.swot[k].map((x, j) => (
                  <p key={j}>
                    <Inline>{x}</Inline>
                  </p>
                ))}
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
export function FirstActions({ analysis }: { analysis: ReturnType<typeof useReport> }) {
  const { t } = useLang()
  if (!analysis.notes.length) return null
  return (
    <section className="advice">
      <h3>{t('First 30 days · Management priorities|أولويات الإدارة في أول 30 يومًا')}</h3>
      {analysis.notes.map((n, i) => (
        <article key={i}>
          <strong dir="auto">
            <Inline>{n.challenge}</Inline>
          </strong>
          <p>
            <Inline>{n.immediateAction}</Inline>
          </p>
        </article>
      ))}
    </section>
  )
}
