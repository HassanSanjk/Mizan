import type { Results } from '../engine'
export type Lens = 'cmmi_iso9001_2026' | 'cmmi_only'
export const combined: Lens = 'cmmi_iso9001_2026'
export const iso = (a: { frameworkLens?: Lens }) => a.frameworkLens !== 'cmmi_only'
export const clauses = [
  'Context of the Organization|سياق المنشأة',
  'Leadership|القيادة',
  'Planning|التخطيط',
  'Support|الدعم والموارد',
  'Operation|التشغيل',
  'Performance Evaluation|تقييم الأداء',
  'Improvement|التحسين',
]
// One primary clause per stable practice ID. Column 9 holds the adaptive follow-up.
export const mapping = [
  [6, 7, 6, 6, 9, 5, 5, 4, 5],
  [9, 7, 7, 7, 7, 7, 7, 9, 9],
  [7, 9, 6, 7, 7, 6, 7, 9, 7],
  [9, 4, 8, 9, 4, 8, 8, 7, 8],
  [9, 4, 7, 7, 6, 9, 9, 4, 5],
  [8, 8, 9, 6, 9, 8, 7, 9, 8],
  [8, 7, 7, 7, 9, 6, 9, 7, 8],
  [6, 6, 4, 9, 9, 8, 5, 10, 6],
  [8, 9, 8, 9, 9, 7, 9, 10, 8],
  [8, 8, 8, 8, 8, 8, 8, 10, 8],
  [10, 9, 10, 9, 7, 7, 9, 9, 10],
  [10, 7, 5, 10, 6, 6, 7, 9, 10],
] as const
export function clauseOf(id: string) {
  const [d, q] = id.split('.').map(Number)
  return mapping[d][q]
}
export function rollup(s: Results) {
  const items = s.rows.flatMap((r) => r.items.map((i) => ({ ...i, d: r.d })))
  return clauses.map((name, i) => {
    const clause = i + 4,
      practices = items.filter((x) => clauseOf(x.id) === clause)
    const rated = practices.filter((x) => x.rating > 0),
      ratedCount = rated.length
    return {
      clause,
      name,
      practices,
      ratedCount,
      score: ratedCount
        ? Math.round(rated.reduce((sum, x) => sum + (x.rating - 1) * 25, 0) / ratedCount)
        : null,
    }
  })
}
export const disclaimer =
  'Diagnostic readiness guide aligned with ISO 9001:2026 (Clauses 4–10) and CMMI maturity levels (1–5). Not an official certification audit, accreditation, or legal compliance opinion.|أداة تشخيصية استرشادية متوافقة مع بنود ISO 9001:2026 (البنود 4–10) ومستويات نضج CMMI (1–5). لا تُعد تدقيق شهادة رسمي أو اعتماداً أو رأياً قانونياً للامتثال.'
export const scale = 'CMMI-aligned 1–5 scale|مقياس نضج متوافق مع CMMI (1–5)'
export const transition =
  'ISO 9001:2026 was published in September 2026. Organizations holding ISO 9001:2015 certification have until September 30, 2029 to transition. Use these priorities to prepare for discussions with an accredited auditor.|صدر معيار ISO 9001:2026 في سبتمبر 2026. تنتهي مهلة انتقال المنشآت الحاصلة على شهادة ISO 9001:2015 في 30 سبتمبر 2029. استخدم الأولويات للاستعداد لمناقشتها مع مدقّق معتمد.'
