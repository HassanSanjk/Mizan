import { Inline, Ltr } from './bidi'
import { useLang } from './ui'
import { anchors, levels, departments } from './catalog'
import { clauses, clauseOf, rollup, scale, disclaimer, transition, iso } from './data/standards'
import { type Results, type Assessment, band, val, maturityBands } from './engine'
export function Scale({ score }: { score?: number | null }) {
  const { t } = useLang()
  return (
    <span className="stdTag">
      {score != null && (
        <>
          {t('Level |المستوى ')}
          {band(score)} · {t(levels[band(score)])} ·{' '}
        </>
      )}
      <Inline>{t(scale)}</Inline>
    </span>
  )
}
export function Clause({ id, a }: { id: string; a: Assessment }) {
  const { t } = useLang(),
    c = clauseOf(id)
  return iso(a) ? (
    <span className="stdTag">
      <Ltr>ISO 9001:2026</Ltr> · {t('Clause|البند')} {c} — {t(clauses[c - 4])}
    </span>
  ) : null
}
export function Disclaimer({ enabled }: { enabled: boolean }) {
  const { t } = useLang()
  return (
    <p className="legal">
      <Inline>
        {t(
          enabled
            ? disclaimer
            : 'CMMI-aligned 1–5 scale for internal diagnosis only. This is not an appraisal or a compliance opinion.|مقياس نضج متوافق مع CMMI من 1 إلى 5 للتشخيص الداخلي فقط. لا يمثل تقييمًا رسميًا أو رأيًا بشأن الامتثال.',
        )}
      </Inline>
    </p>
  )
}
export function MethodTable() {
  const { t } = useLang()
  return (
    <div className="methodScale">
      <h3>
        <Inline>{t(scale)}</Inline>
      </h3>
      <table>
        <thead>
          <tr>
            {[
              'Rating|التقييم',
              'Mizan level|مستوى ميزان',
              'Practice points|نقاط الممارسة',
              'Score range|نطاق الدرجة',
              'Observed practice|وصف الممارسة',
            ].map((l) => (
              <th key={l}>{t(l)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {maturityBands.map(({ rating, points, min, max, label: name }) => (
            <tr key={name}>
              <td>{rating}</td>
              <td>{t(name)}</td>
              <td>{points}</td>
              <td>
                <Ltr>
                  {min}–{max}
                </Ltr>
              </td>
              <td>{t(anchors[rating])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="small">
        <Inline>
          {t(
            'These are Mizan’s own diagnostic anchors, not official CMMI level names or an appraisal.|هذه أوصاف استرشادية خاصة بميزان، ولا تمثل المسميات الرسمية لمستويات CMMI أو تقييمًا رسميًا.',
          )}
        </Inline>
      </p>
    </div>
  )
}
export function Readiness({
  a,
  s,
  select,
}: {
  a: Assessment
  s: Results
  select?: (d: number) => void
}) {
  const { t } = useLang()
  if (!iso(a)) return null
  return (
    <section className={select ? 'readiness card' : 'readiness'}>
      <h2>
        <Inline>
          {t('ISO 9001:2026 Readiness Overview|نظرة عامة على الجاهزية لمعيار ISO 9001:2026')}
        </Inline>
      </h2>
      <p className="small">
        <Inline>
          {t(
            'Aligned with ISO 9001:2026 (Readiness Guide)|متوافق مع ISO 9001:2026 (دليل الجاهزية)',
          )}
        </Inline>
      </p>
      <div className="stdRow stdHeader">
        {['Clause|البند', 'Score|الدرجة', 'Rated|المقيّم', 'Readiness|الجاهزية'].map((l) => (
          <span key={l}>{t(l)}</span>
        ))}
      </div>
      {rollup(s).map(({ clause, name, practices, ratedCount, score }) => {
        const row = (
          <>
            <span>
              {clause} · {t(name)}
            </span>
            <b>{val(score)}</b>
            <Ltr>
              {ratedCount}/{practices.length}
            </Ltr>
            <span>
              {t(
                score === null
                  ? 'Not Assessed|غير مقيّم'
                  : score < 40
                    ? 'Foundational|يحتاج إلى تأسيس'
                    : score < 75
                      ? 'Developing|قيد التطوير'
                      : 'Ready-leaning|يقترب من الجاهزية',
              )}
            </span>
          </>
        )
        return select && practices.length ? (
          <details key={clause}>
            <summary className="stdRow">{row}</summary>
            {practices.map((i) => (
              <button className="rowButton" key={i.id} onClick={() => select(i.d)}>
                <b>{t(departments[i.d].short)}</b>
                <span>{t(i.question)}</span>
                <Ltr>{i.rating ? i.rating + '/5' : '—'}</Ltr>
              </button>
            ))}
          </details>
        ) : (
          <div className="stdRow" key={clause}>
            {row}
          </div>
        )
      })}
      <p className="small">
        <Inline>
          {t(
            'Mean of rated practices. Mizan bands are 0–39, 40–74 and 75–100.|متوسط درجات الممارسات المقيّمة. نطاقات ميزان هي 0–39، 40–74، 75–100.',
          )}
        </Inline>
      </p>
      <p className="small">
        <Inline>{t(transition)}</Inline>
      </p>
      <Disclaimer enabled />
    </section>
  )
}
