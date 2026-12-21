import { listHeading, cleanPercents } from './format'
import { type Assessment, type Results, band, val, demo } from './engine'
import { type Translate, departments } from './catalog'
import { combined, iso, rollup, clauseOf } from './data/standards'

export const digits = (s: string) =>
  s.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (c) => String(c.charCodeAt(0) & 15))
const originalSaudiProfile = demo(true).profile
export function localized(a: Assessment, ar: boolean): Assessment {
  if (!a.saudi) return a
  if (ar) return a
  const profile = {
    ...a.profile,
    name: 'Rawafid Al-Duroob Logistics',
    country: 'Riyadh, Saudi Arabia',
    model: 'B2B transport and storage',
    structure: 'Central management with regional branches',
    revenue: 'SAR 72 million',
    objective:
      'Achieve 96% on-time shipments and standardize warehouse processes at all three branches.',
    challenge:
      'Overdue driver appraisals, duplicate manual stock entries, inconsistent complaint handling times across branches.',
  }
  // Localize only seeded fields. Never replace an edited priority with its sample translation.
  for (const k of Object.keys(originalSaudiProfile) as (keyof typeof originalSaudiProfile)[]) {
    if (a.profile[k] !== originalSaudiProfile[k]) profile[k] = a.profile[k]
  }
  return { ...a, profile }
}
export type Report = {
  executiveSummary: string
  challengeTraceability: {
    challenge: string
    affectedDepartments: string[]
    diagnosticLink: string
    immediateAction: string
  }[]
  priorityFindings: {
    department: string
    practice: string
    riskNote: string
    businessImpact: string
  }[]
  roadmap: {
    department: string
    ownerRole: string
    effort: 'Low' | 'Medium' | 'High'
    days1to30: string
    days31to60: string
    days61to90: string
  }[]
  swot: { strengths: string[]; weaknesses: string[]; opportunities: string[]; threats: string[] }
}
export function compact(a: Assessment, s: Results, t: Translate, ar: boolean) {
  const p = localized(a, ar).profile,
    lens = iso(a)
  const rated = s.rows.flatMap((r) =>
    r.rated.map((item) => ({
      department: t(r.short),
      practice: t(item.question),
      rating: item.rating,
      ...(lens ? { isoClause: clauseOf(item.id) } : {}),
    })),
  )
  const byRating = rated.sort((x, y) => x.rating - y.rating)
  return {
    language: ar ? 'ar' : 'en',
    frameworkLens: a.frameworkLens ?? combined,
    company: {
      name: p.name,
      industry: t(p.industry),
      country: p.country,
      employees: +p.employees,
      revenueRange: t(p.revenue),
      yearsInOperation: +p.years,
      businessModel: t(p.model),
      structure: t(p.structure),
    },
    strategicObjectives: p.objective,
    mainChallenges: p.challenge,
    scores: {
      overall: s.score === null ? null : Math.round(s.score),
      maturityLevel: band(s.score),
      evidenceConfidence: s.confidence,
      departments: s.rows.map((r) => ({
        id: r.d,
        name: t(r.short),
        score: r.score === null ? null : Math.round(r.score),
        risk: r.risk,
        ratedCount: r.rated.length,
        impact: r.impact,
        exposure: r.exposure,
      })),
    },
    ...(lens
      ? {
          isoClauseScores: rollup(s)
            .filter((c) => c.ratedCount)
            .map((c) => ({
              clause: c.clause,
              name: t(c.name),
              score: c.score,
              ratedCount: c.ratedCount,
            })),
        }
      : {}),
    weakestPractices: byRating.slice(0, 6),
    strongestPractices: [...byRating]
      .reverse()
      .filter((i) => i.rating >= 4)
      .slice(0, 4),
    evidenceDiscrepancies: s.rows
      .flatMap((r) =>
        r.rated.flatMap((i) =>
          i.evidence
            .filter((e) => e.conflict)
            .map((e) => ({
              department: t(r.short),
              metric: t(e.label),
              rating: i.rating,
              actual: e.value,
              target: e.target,
            })),
        ),
      )
      .filter(
        (e, i, array) =>
          array.findIndex((x) => x.metric === e.metric && x.actual === e.actual) === i,
      )
      .slice(0, 18),
  }
}
const rules: [RegExp, number, string][] = [
  [
    /turnover|retention|دوران|تسرب/i,
    1,
    'Compare exit reasons by team and tenure. Agree a retention action with line managers.|حلّل أسباب المغادرة حسب الفريق ومدة الخدمة، واتفق مع المديرين على إجراء للاحتفاظ بالكفاءات.',
  ],
  [
    /onboard|induction|تهيئة|تأهيل/i,
    1,
    'Use a signed induction checklist and review it after the first month.|اعتمد قائمة تهيئة للموظف الجديد وراجعها بعد الشهر الأول.',
  ],
  [
    /infect|عدوى/i,
    1,
    'Verify staff training records and schedule infection-control refreshers with the clinic lead.|راجع سجلات تدريب العاملين ونسّق دورات مكافحة العدوى مع مسؤول العيادة.',
  ],
  [
    /privacy|خصوصي/i,
    7,
    'Assign a records custodian and review who can see each patient file.|عيّن مسؤولًا للسجلات وراجع صلاحيات الاطلاع على كل ملف طبي.',
  ],
  [
    /security|cyber|أمن|حماية/i,
    6,
    'Approve a basic access policy and review privileges with IT support.|اعتمد سياسة لضبط الوصول وراجع الصلاحيات مع الدعم التقني.',
  ],
  [
    /patient records|paper|ورقي|ملفات المرضى/i,
    6,
    'Inventory paper files and pilot controlled indexing with a retrieval log.|احصر الملفات الورقية وجرّب فهرستها مع تسجيل طلبات الاسترجاع.',
  ],
  [
    /follow.?up|appointment|مواعيد|متابعة/i,
    5,
    'Reconcile missed appointments daily and name a person to contact each patient.|راجع المواعيد الفائتة يوميًا وحدّد مسؤول التواصل مع كل مريض.',
  ],
  [
    /sheet|manual|duplicate|يدوي|تكرار/i,
    6,
    'Replace duplicate sheets with one controlled register and reconcile a sample.|وحّد الجداول في سجل معتمد وطابق عينة من الإدخالات.',
  ],
  [
    /review|appraisal|تقييم/i,
    1,
    'Match signed reviews to the eligible roster and book overdue meetings.|طابق التقييمات الموقعة بقائمة المستحقين وحدد مواعيد التقييمات المتأخرة.',
  ],
  [
    /complaint|شكاو|رضا/i,
    8,
    'Assign a case owner and compare response times across branches.|عيّن مسؤولًا لكل شكوى وقارن أوقات الاستجابة بين الفروع.',
  ],
  [
    /shipment|driver|dispatch|سائق|شحن|مستودع/i,
    5,
    'Review route exceptions and agree a standard dispatch checklist.|راجع استثناءات الرحلات واعتمد قائمة موحدة لإجراءات الإرسال.',
  ],
  [
    /cash|margin|تكلف|سيولة/i,
    2,
    'Review a monthly variance with the budget owner.|راجع الفروقات الشهرية مع مسؤول الميزانية.',
  ],
]
export function commitments(a: Assessment, s: Results, t: Translate) {
  return [a.profile.challenge, a.profile.objective].flatMap((text, index) =>
    text
      .split(
        /[,،;؛\n]+|[.!؟](?=\s|$)|\s+(?:or|and)\s+(?=(?:security|no |manual|missed|privacy|infection))/i,
      )
      .map((x, i) => cleanPercents(listHeading(x, i)))
      .filter(Boolean)
      .map((challenge) => {
        const clinic = a.profile.industry.startsWith('Healthcare')
        const match = rules.find(([rx]) => rx.test(challenge))
        const otherSector =
          !clinic && /privacy|خصوصي|follow.?up|appointment|مواعيد|متابعة/i.test(challenge)
        const task = otherSector
          ? /privacy|خصوصي/i.test(challenge)
            ? 'Limit access to sensitive records and review permissions with the data owner.|قيّد الوصول إلى السجلات الحساسة وراجع الصلاحيات مع المسؤول عن البيانات.'
            : 'List overdue commitments and assign someone to follow up on each one.|احصر الالتزامات المتأخرة وحدد مسؤولًا لمتابعة كل منها.'
          : match?.[2]
        const d = match?.[1] ?? (index ? 0 : (s.gaps[0]?.d ?? 0))
        const r = s.rows.find((x) => x.d === d)
        return {
          challenge,
          d,
          objective: index === 1,
          affectedDepartments: [t(departments[d].short)],
          diagnosticLink: r?.rated.length
            ? t('Department score |درجة الإدارة ') +
              val(r.score) +
              '/100 · ' +
              t(r.weakest.question)
            : t(
                'Not assessed. Validate the scope before drawing conclusions.|لم تُقيّم هذه الإدارة. تحقّق من نطاق التقييم أولًا.',
              ),
          immediateAction: task
            ? t(task)
            : t(
                'Agree one measurable outcome, an owner and a review date for this priority.|حدّد نتيجة قابلة للقياس ومسؤولًا وموعد مراجعة لهذه الأولوية.',
              ),
        }
      }),
  )
}
export function cacheKey(a: Assessment, ar: boolean) {
  const data = JSON.stringify([
    'bands-2026-2',
    a.profile,
    a.mode,
    a.scope,
    Object.entries(a.answers).sort(),
    a.files.map((f) => [f.use, f.name, f.observations.map((o) => [o.metric, o.value, o.line])]),
    a.frameworkLens ?? combined,
    ar,
  ])
  let h = 2166136261,
    k = 5381
  for (let i = 0; i < data.length; i++) {
    h = Math.imul(h ^ data.charCodeAt(i), 16777619)
    k = Math.imul(k, 33) ^ data.charCodeAt(i)
  }
  return 'mizan.v2-iso.' + (h >>> 0).toString(36) + '-' + (k >>> 0).toString(36)
}
