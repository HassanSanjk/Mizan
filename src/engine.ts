import { departments as areas, industries, levels, type Translate } from './catalog'
import { actions } from './actions'
import company from '../samples/company.json'
import saudi from '../samples/sa/company.json'
import saHR from '../samples/sa/الموارد-البشرية.csv'
import saFinance from '../samples/sa/الملخص-المالي.csv'
import saSales from '../samples/sa/المبيعات-والتوقعات.csv'
import saOps from '../samples/sa/مؤشرات-التشغيل.csv'
import saComplaints from '../samples/sa/سجل-شكاوى-العملاء.csv'
import hr from '../samples/HR-monthly-report.csv'
import finance from '../samples/Financial-summary.csv'
import cx from '../samples/Customer-complaints-register.csv'
import sales from '../samples/Sales-performance.csv'
import ops from '../samples/Operational-KPIs.csv'

export const samples: Record<string, string> = {
  'HR-monthly-report.csv': hr,
  'Financial-summary.csv': finance,
  'Sales-performance.csv': sales,
  'Customer-complaints-register.csv': cx,
  'Operational-KPIs.csv': ops,
}
export const saudiSamples: Record<string, string> = {
  'الموارد-البشرية.csv': saHR,
  'الملخص-المالي.csv': saFinance,
  'المبيعات-والتوقعات.csv': saSales,
  'سجل-شكاوى-العملاء.csv': saComplaints,
  'مؤشرات-التشغيل.csv': saOps,
}
function normalizeNumbers(line: string) {
  return line
    .replace(/[٠-٩]/g, (n) => String(n.charCodeAt(0) - 1632))
    .replace(/[۰-۹]/g, (n) => String(n.charCodeAt(0) - 1776))
    .replaceAll('٫', '.')
    .replaceAll('،', ',')
}
export const metrics = [
  ['Performance review completion|إنجاز تقييم الأداء', '1.0', 90, 1],
  ['Annual employee turnover|دوران الموظفين السنوي', '1.1', 15, -1],
  ['Operating margin|هامش التشغيل', '2.1', 12, 1],
  ['Monthly accounts reconciled|الحسابات الشهرية المطابقة', '2.0', 95, 1],
  ['Forecast error|خطأ التوقع', '3.0', 10, -1],
  ['Complaints resolved on time|الشكاوى المحلولة في الموعد', '8.0', 90, 1],
  ['Documented workflows|العمليات الموثقة', '5.0', 80, 1],
  ['Manual stock entries|إدخالات المخزون اليدوية', '5.1', 20, -1],
  ['On-time deliveries|التسليم في الموعد', '5.5', 90, 1],
  ['Roles with trained deputies|الأدوار ذات البديل المدرب', '0.1', 80, 1],
  ['Strategic priorities measured|الأولويات الاستراتيجية المقاسة', '0.0', 90, 1],
  ['Campaigns with conversion data|الحملات ذات بيانات التحويل', '4.0', 85, 1],
  ['Digital handoffs|عمليات التسليم الرقمية', '6.0', 80, 1],
  ['Risks with named owners|المخاطر ذات المسؤولين المحددين', '7.0', 95, 1],
  ['Supplier deliveries on time|شحنات الموردين في الموعد', '9.0', 90, 1],
  ['Corrective actions verified|الإجراءات التصحيحية المتحقق منها', '10.0', 90, 1],
  ['Automation pilots with baselines|تجارب الأتمتة ذات خط أساس', '11.0', 80, 1],
  ['Prospects qualified|العملاء المحتملون المؤهلون', '3.1', 80, 1],
] as const
export type Observation = { metric: number; value: number; line: number; excerpt: string }
export type Evidence = { name: string; observations: Observation[]; use: boolean; sample?: boolean }
export function extract(name: string, text: string): Evidence {
  const observations: Observation[] = []
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
  lines.forEach((line, i) => {
    const match = normalizeNumbers(line)
      .trim()
      .replace(/["“”]/g, '')
      .match(/^([^,;:=\t]+?)\s*[,;:=\t]\s*(\d+(?:\.\d+)?)\s*(?:%|٪)?\s*(?:[,;\t]|$)/)
    if (!match) return
    const label = match[1].trim().toLowerCase().replace(/[_-]/g, ' ')
    const metric = metrics.findIndex(([key]) =>
      key
        .toLowerCase()
        .split('|')
        .some((x) => x.replace(/-/g, ' ') === label),
    )
    const value = Number(match[2])
    if (metric >= 0 && value <= 100 && observations.length < 50)
      observations.push({ metric, value, line: i + 1, excerpt: line.slice(0, 240) })
  })
  return {
    name,
    observations,
    use: observations.length > 0,
    sample: /fictional data|بيانات افتراضية/i.test(lines[0]),
  }
}
export const modes = [
  'Quick assessment|تقييم سريع',
  'Comprehensive assessment|تقييم شامل',
  'Document-based assessment|تقييم المستندات',
]
export type Profile = {
  name: string
  industry: string
  country: string
  employees: string
  revenue: string
  years: string
  model: string
  structure: string
  objective: string
  challenge: string
}
export type Assessment = {
  demo: boolean
  saudi?: boolean
  profile: Profile
  scope: number[]
  mode: number
  answers: Record<string, number>
  files: Evidence[]
  done: Record<string, boolean>
  step: number
  index: number
  finished: boolean
}
export function blank(): Assessment {
  return {
    demo: false,
    profile: {
      name: '',
      industry: '',
      country: '',
      employees: '',
      revenue: '',
      years: '',
      model: '',
      structure: '',
      objective: '',
      challenge: '',
    },
    scope: areas.map((_, i) => i),
    mode: 0,
    answers: {},
    files: [],
    done: {},
    step: 0,
    index: 0,
    finished: false,
  }
}
export function demo(isSaudi = false): Assessment {
  const source = isSaudi ? saudi : company
  const answers: Record<string, number> = {}
  source.ratings.forEach((row, d) => row.forEach((rating, q) => (answers[d + '.' + q] = rating)))
  return {
    ...blank(),
    demo: true,
    saudi: isSaudi,
    mode: 1,
    finished: true,
    profile: isSaudi
      ? {
          name: saudi.name,
          industry: industries[6],
          country: saudi.city + '، ' + saudi.country,
          employees: String(saudi.employees),
          years: String(saudi.years),
          model: saudi.model,
          revenue:
            (saudi.annualRevenueSAR / 1000000).toLocaleString('ar-SA-u-nu-arab') + ' مليون ريال سعودي',
          structure: saudi.structure,
          objective: saudi.objective,
          challenge: saudi.challenge,
        }
      : {
          name: company.name,
          industry: industries[10],
          country: 'Dubai, UAE',
          employees: String(company.employees),
          years: String(company.years),
          model: company.model,
          revenue: 'AED 45 million',
          structure: company.structure,
          objective: company.objective,
          challenge: company.challenge,
        },
    answers,
    files: Object.entries(isSaudi ? saudiSamples : samples).map(([name, text]) => extract(name, text)),
  }
}
export function practice(id: string, a: Assessment) {
  const [d, q] = id.split('.').map(Number)
  if (id === '5.1' && ![0, 2, 3, 6, 8, 10].includes(industries.indexOf(a.profile.industry)))
    return 'Reconcile service requests with digital records|مطابقة طلبات الخدمة مع السجلات الرقمية'
  if (id === '0.1' && Number(a.profile.employees) < 30)
    return 'Prepare a backup for decisions usually made by the founder|إعداد بديل للقرارات التي يتخذها المؤسس عادةً'
  if (id === '3.0' && a.profile.industry === industries[9])
    return 'Compare projected service demand with actual requests|مقارنة الطلب المتوقع على الخدمة بالطلبات الفعلية'
  if (id === '5.0' && a.profile.industry === industries[1])
    return 'Document and update patient handover procedures|توثيق وتحديث إجراءات تسليم المرضى'
  if (id === '5.0' && a.profile.industry === industries[0])
    return 'Document site handovers and revisions to work instructions|توثيق تسليم المواقع وتعديلات تعليمات العمل'
  return areas[d].q[q]
}
export function matches(id: string, a: Assessment) {
  return practice(id, a) === areas[Number(id.split('.')[0])].q[Number(id.split('.')[1])]
}
export function questions(a: Assessment) {
  if (a.mode === 1)
    return a.scope.flatMap((d) =>
      areas[d].q.slice(0, (a.answers[d + '.0'] || 5) <= 2 ? 9 : 8).map((_, q) => d + '.' + q),
    )
  if (a.mode === 2) {
    const applicable = a.scope.flatMap((d) =>
      Array.from(
        new Set([
          d + '.0',
          ...metrics.filter((x) => x[1].startsWith(d + '.') && matches(x[1], a)).map((x) => x[1]),
        ]),
      ),
    )
    return applicable.sort((x, y) => Number(trace(a, y).length > 0) - Number(trace(a, x).length > 0))
  }
  const ranked = [0, 1, 5, 2, 3, 8, 6, 7, 9, 10, 4, 11].filter((d) => a.scope.includes(d))
  const ids = ranked.map((d) => d + '.0')
  for (let q = 1; q < 8; q++) for (const d of ranked) if (ids.length < 18) ids.push(d + '.' + q)
  return ids
}
export function trace(a: Assessment, id: string) {
  const rating = a.answers[id] || 0
  return a.files
    .filter((f) => f.use)
    .flatMap((file) =>
      file.observations
        .filter((o) => metrics[o.metric][1] === id && matches(id, a))
        .map((o) => {
          const [label, , target, direction] = metrics[o.metric]
          const fail = (o.value - target) * direction < 0
          return {
            ...o,
            label,
            target,
            direction,
            file: file.name,
            fail,
            conflict: rating >= 4 && fail,
            support: (rating >= 4 && !fail) || (rating > 0 && rating <= 2 && fail),
          }
        }),
    )
}
const mean = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : null)
export const band = (score: number | null) => (score === null ? 0 : Math.round(score / 25) + 1)
export const val = (score: number | null) => (score === null ? '—' : String(Math.round(score)))
export function analyze(a: Assessment) {
  const ids = questions(a)
  const rows = a.scope.map((d) => {
    const area = areas[d]
    const items = ids
      .filter((id) => id.startsWith(d + '.'))
      .map((id) => {
        const rating = a.answers[id] || 0,
          evidence = trace(a, id)
        const conflict = evidence.some((e) => e.conflict)
        const support = !conflict && evidence.some((e) => e.support)
        return { id, rating, evidence, conflict, support, question: practice(id, a) }
      })
    const rated = items.filter((x) => x.rating)
    const score = mean(rated.map((x) => (x.rating - 1) * 25))
    const weakest = [...rated].sort(
      (a, b) => Number(b.conflict) - Number(a.conflict) || a.rating - b.rating,
    )[0]
    const conflict = !!weakest?.conflict
    const exposure = weakest ? (conflict ? 5 : 6 - weakest.rating) : 0
    const risk = exposure * area.impact
    const severity = risk >= 20 ? 3 : risk >= 12 ? 2 : risk >= 6 ? 1 : 0
    const priority = !weakest ? 0 : conflict ? 100 : risk * 3 + (4 - area.effort)
    const backed = rated.filter((x) => x.support).length
    return {
      d,
      ...area,
      items,
      rated,
      score,
      weakest,
      conflict,
      exposure,
      risk,
      severity,
      priority,
      backed,
    }
  })
  const rated = rows.flatMap((x) => x.rated)
  const ranked = rows
    .filter((x) => x.score !== null)
    .sort((x, y) => y.priority - x.priority || x.score! - y.score!)
  const gaps = ranked.filter((x) => x.conflict || x.weakest.rating <= 3)
  const strengths = rows
    .flatMap((r) => r.rated.filter((i) => i.rating >= 4 && !i.conflict).map((item) => ({ r, item })))
    .sort((a, b) => b.item.rating - a.item.rating || Number(b.item.support) - Number(a.item.support))
  const score = mean(ranked.map((x) => x.score!))
  const coverage = ids.length ? Math.round((100 * rated.length) / ids.length) : 0
  const confidence = rated.length
    ? Math.round((100 * rated.filter((x) => x.support).length) / rated.length)
    : null
  const completed = ids.filter((id) => id in a.answers).length
  return {
    rows,
    ranked,
    gaps,
    strengths,
    ids,
    score,
    coverage,
    confidence,
    completed,
    rated: rated.length,
    backed: rated.filter((x) => x.support).length,
  }
}
export type Results = ReturnType<typeof analyze>
export type Row = Results['rows'][number]
export function finding(r: Row, t: Translate) {
  const w = r.weakest
  if (!w) return t(levels[0])
  const e = w.evidence.find((x) => x.conflict)
  if (e) {
    const counts = e.metric === 0 ? normalizeNumbers(e.excerpt).match(/(\d+)\s+(?:of|من)\s+(\d+)/i) : null
    const statement = t(
      `${t(e.label)} is ${e.value}% despite a ${w.rating}/5 rating.|بلغت نسبة ${t(e.label)} ${e.value}٪ رغم تقييم الإدارة للممارسة بـ ${w.rating} من 5.`,
    )
    if (
      counts &&
      Number(counts[2]) > 0 &&
      Math.round((Number(counts[1]) * 100) / Number(counts[2])) === e.value
    ) {
      const pending = Number(counts[2]) - Number(counts[1])
      return (
        statement +
        t(` Records show ${pending} reviews outstanding.| بقي ${pending} موظفًا دون تقييم موثّق.`)
      )
    }
    return statement
  }
  return t(w.question) + ' · ' + t(levels[w.rating]) + ' (' + w.rating + '/5)'
}
export function recommendation(r: Row, t: Translate) {
  if (!r.weakest)
    return t('Collect a rating and review a source record first.|اجمع تقييمًا وراجع سجلًا أولًا.')
  if (r.d === 1 && r.weakest.id === '1.1')
    return t(
      'Review exit themes with managers and agree on one retention experiment.|راجع أسباب المغادرة مع المديرين واتفق على تجربة واحدة لتحسين الاستبقاء.',
    )
  if ((r.weakest.id === r.d + '.0' && r.d !== 0) || r.weakest.id === '0.1' || r.weakest.id === '5.1')
    return t(r.action)
  const p = t(r.weakest.question)
  return t(
    `Set an owner and checklist for “${p}”. Review one completed case weekly.|عيّن مسؤولًا وقائمة تحقق لممارسة «${p}». راجع حالة مكتملة أسبوعيًا.`,
  )
}
export function summary(a: Assessment, s: Results, t: Translate) {
  if (s.score === null)
    return t(
      'Rate at least one practice to identify priorities. Unrated practices do not affect maturity.|قيّم ممارسة واحدة على الأقل لتحديد الأولويات. لا تؤثر الممارسات غير المقيمة على النضج.',
    )
  const best = [...s.ranked].sort((a, b) => b.score! - a.score!)[0],
    r = s.gaps[0]
  const name = a.profile.name
  const first = t(
    `${name} scores ${val(s.score)}/100. ${t(best.short)} leads at ${val(best.score)}/100.|سجلت ${name} درجة ${val(s.score)}/100. يتصدر قسم ${t(best.short)} بدرجة ${val(best.score)}/100.`,
  )
  const margin = best.items.flatMap((i) => i.evidence).find((e) => e.metric === 2)
  const financial = margin
    ? t(` The reported operating margin is ${margin.value}%.| هامش التشغيل المعلن ${margin.value}%.`)
    : ''
  return (
    first +
    financial +
    ' ' +
    (r
      ? t(`Start with ${t(r.short)}. |ابدأ بقسم ${t(r.short)}. `) +
        finding(r, t) +
        ' ' +
        recommendation(r, t)
      : t(
          'Maintain current controls and verify the results next quarter.|حافظ على الضوابط وتحقق من النتائج في الربع القادم.',
        ))
  )
}
export const phases = ['First 30 days|أول ٣٠ يومًا', 'Days 31–60|الأيام ٣١–٦٠', 'Days 61–90|الأيام ٦١–٩٠']
export function milestone(r: Row, k: number, t: Translate) {
  if (
    k > 0 &&
    ((r.weakest?.id === r.d + '.0' && r.d !== 0) || r.weakest?.id === '0.1' || r.weakest?.id === '5.1')
  )
    return t(actions[r.d][k - 1])
  const q = r.weakest ? t(r.weakest.question) : ''
  return [
    recommendation(r, t),
    t(
      `Pilot the revised process with one team. Log exceptions for “${q}”.|جرّب العملية مع فريق واحد وسجّل استثناءات «${q}».`,
    ),
    t(
      `Compare the latest records with the baseline for “${q}”. Decide whether to expand.|قارن أحدث السجلات بخط أساس «${q}» وقرّر إمكان التوسع.`,
    ),
  ][k]
}
export function taskKey(r: Row, k: number) {
  return [r.weakest?.id, r.weakest?.rating, Number(r.conflict), k].join('-')
}
